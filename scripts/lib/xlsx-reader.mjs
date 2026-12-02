import fs from "node:fs";
import zlib from "node:zlib";

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_DIR_SIGNATURE = 0x02014b50;
const LOCAL_HEADER_SIGNATURE = 0x04034b50;

/**
 * Minimal pure-Node ZIP reader supporting stored (0) and deflated (8) entries
 * for reading .xlsx OpenXML files without third-party dependencies.
 * @param {string} filePath
 * @returns {Map<string, Buffer>}
 */
export function readZipEntries(filePath) {
  const buf = fs.readFileSync(filePath);

  let eocdOffset = -1;
  const minOffset = Math.max(0, buf.length - 65557);
  for (let i = buf.length - 22; i >= minOffset; i -= 1) {
    if (buf.readUInt32LE(i) === EOCD_SIGNATURE) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error(`Invalid ZIP archive (EOCD not found): ${filePath}`);
  }

  const totalEntries = buf.readUInt16LE(eocdOffset + 10);
  const centralDirOffset = buf.readUInt32LE(eocdOffset + 16);

  /** @type {Map<string, Buffer>} */
  const entries = new Map();
  let cursor = centralDirOffset;

  for (let idx = 0; idx < totalEntries; idx += 1) {
    if (buf.readUInt32LE(cursor) !== CENTRAL_DIR_SIGNATURE) {
      throw new Error(`Invalid ZIP central directory signature at offset ${cursor}`);
    }

    const compressionMethod = buf.readUInt16LE(cursor + 10);
    const compressedSize = buf.readUInt32LE(cursor + 20);
    const fileNameLen = buf.readUInt16LE(cursor + 28);
    const extraLen = buf.readUInt16LE(cursor + 30);
    const commentLen = buf.readUInt16LE(cursor + 32);
    const localHeaderOffset = buf.readUInt32LE(cursor + 42);

    const fileName = buf.toString("utf8", cursor + 46, cursor + 46 + fileNameLen);
    cursor += 46 + fileNameLen + extraLen + commentLen;

    if (buf.readUInt32LE(localHeaderOffset) !== LOCAL_HEADER_SIGNATURE) {
      throw new Error(`Invalid ZIP local header signature for entry "${fileName}"`);
    }

    const localNameLen = buf.readUInt16LE(localHeaderOffset + 26);
    const localExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
    const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
    const rawData = buf.subarray(dataStart, dataStart + compressedSize);

    if (compressionMethod === 0) {
      entries.set(fileName, Buffer.from(rawData));
    } else if (compressionMethod === 8) {
      entries.set(fileName, zlib.inflateRawSync(rawData));
    } else {
      throw new Error(
        `Unsupported ZIP compression method ${compressionMethod} for "${fileName}"`
      );
    }
  }

  return entries;
}

/**
 * Decodes XML character references and predefined XML entities.
 * @param {string} value
 * @returns {string}
 */
export function decodeXmlEntities(value) {
  return value
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

/**
 * Parses attributes from an XML opening tag string.
 * @param {string} attrText
 * @returns {Record<string, string>}
 */
function parseAttributes(attrText) {
  /** @type {Record<string, string>} */
  const attrs = {};
  for (const match of attrText.matchAll(/([A-Za-z0-9:_-]+)="([^"]*)"/g)) {
    const key = match[1];
    const val = match[2];
    if (key !== undefined && val !== undefined) {
      attrs[key] = decodeXmlEntities(val);
    }
  }
  return attrs;
}

/**
 * Reads a named worksheet from an .xlsx workbook and returns rows keyed by column letter.
 * @param {string} xlsxPath
 * @param {string} targetSheetName
 */
export function readWorksheetRows(xlsxPath, targetSheetName) {
  const entries = readZipEntries(xlsxPath);

  const workbookBuf = entries.get("xl/workbook.xml");
  const relsBuf = entries.get("xl/_rels/workbook.xml.rels");
  if (!workbookBuf || !relsBuf) {
    throw new Error("Invalid XLSX structure: missing workbook.xml or workbook.xml.rels");
  }

  const workbookXml = workbookBuf.toString("utf8");
  const relsXml = relsBuf.toString("utf8");

  /** @type {Map<string, string>} */
  const relTargetById = new Map();
  for (const m of relsXml.matchAll(/<Relationship\s+([^>]+?)\/>/g)) {
    const attrs = parseAttributes(m[1] ?? "");
    if (attrs.Id && attrs.Target) {
      const normalized = attrs.Target.startsWith("/")
        ? attrs.Target.slice(1)
        : attrs.Target.startsWith("xl/")
          ? attrs.Target
          : `xl/${attrs.Target}`;
      relTargetById.set(attrs.Id, normalized);
    }
  }

  let targetWorksheetPath = null;
  const availableSheets = [];
  for (const m of workbookXml.matchAll(/<sheet\s+([^>]+?)\/>/g)) {
    const attrs = parseAttributes(m[1] ?? "");
    if (attrs.name) {
      availableSheets.push(attrs.name);
    }
    if (attrs.name === targetSheetName) {
      const rId = attrs["r:id"];
      if (rId && relTargetById.has(rId)) {
        targetWorksheetPath = relTargetById.get(rId) ?? null;
      }
    }
  }

  if (!targetWorksheetPath) {
    throw new Error(
      `Worksheet "${targetSheetName}" not found. Available sheets: ${availableSheets.join(", ")}`
    );
  }

  const sheetBuf = entries.get(targetWorksheetPath);
  if (!sheetBuf) {
    throw new Error(`Worksheet XML missing at "${targetWorksheetPath}"`);
  }

  /** @type {string[]} */
  const sharedStrings = [];
  const sharedStringsBuf = entries.get("xl/sharedStrings.xml");
  if (sharedStringsBuf) {
    const ssXml = sharedStringsBuf.toString("utf8");
    for (const si of ssXml.matchAll(/<si[^>]*>(.*?)<\/si>/gs)) {
      const parts = [];
      for (const t of (si[1] ?? "").matchAll(/<t[^>]*>(.*?)<\/t>/gs)) {
        parts.push(decodeXmlEntities(t[1] ?? ""));
      }
      sharedStrings.push(parts.join(""));
    }
  }

  const sheetXml = sheetBuf.toString("utf8");
  /** @type {Array<{ rowNumber: number; cells: Record<string, string> }>} */
  const rows = [];

  for (const rowMatch of sheetXml.matchAll(/<row\s+([^>]*?)>(.*?)<\/row>/gs)) {
    const rowAttrs = parseAttributes(rowMatch[1] ?? "");
    const rowNumber = Number(rowAttrs.r);
    const rowBody = rowMatch[2] ?? "";

    /** @type {Record<string, string>} */
    const cells = {};
    for (const cellMatch of rowBody.matchAll(/<c\s+([^>]*?)(?:\/>|>(.*?)<\/c>)/gs)) {
      const cellAttrs = parseAttributes(cellMatch[1] ?? "");
      const ref = cellAttrs.r;
      if (!ref) continue;
      const col = ref.replace(/\d+$/, "");
      const cellType = cellAttrs.t ?? "";
      const cellBody = cellMatch[2] ?? "";

      let value = "";
      if (cellType === "inlineStr") {
        const parts = [];
        for (const t of cellBody.matchAll(/<t[^>]*>(.*?)<\/t>/gs)) {
          parts.push(decodeXmlEntities(t[1] ?? ""));
        }
        value = parts.join("");
      } else if (cellType === "s") {
        const vMatch = cellBody.match(/<v>(.*?)<\/v>/s);
        if (vMatch) {
          const idx = Number(vMatch[1]);
          value = sharedStrings[idx] ?? "";
        }
      } else {
        const vMatch = cellBody.match(/<v>(.*?)<\/v>/s);
        if (vMatch) {
          value = decodeXmlEntities(vMatch[1] ?? "");
        }
      }

      if (value !== "") {
        cells[col] = value;
      }
    }

    rows.push({ rowNumber, cells });
  }

  return {
    sheetName: targetSheetName,
    worksheetPath: targetWorksheetPath,
    rows,
  };
}
