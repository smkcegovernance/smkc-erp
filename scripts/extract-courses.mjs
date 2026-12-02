import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { readWorksheetRows } from "./lib/xlsx-reader.mjs";

const PROJECT_ROOT = process.cwd();
const EXCEL_RELATIVE_PATH = "references/Kaushalya_Prashikshan_Course_Criteria.xlsx";
const OUTPUT_RELATIVE_PATH = "src/config/courses.generated.json";
const WORKSHEET_NAME = "Course Criteria";
const PROGRAMME_CODE = "SMKC-WCD-SKILL-2026";

const EXPECTED_HEADERS = {
  A: "Sr. No.",
  B: "कोर्सचे नाव",
  C: "कालावधी",
  D: "संख्या",
  E: "पात्रता निकष (Criteria)",
};

/**
 * Generates a unique, deterministic URL-friendly slug from the Excel course name.
 * @param {string} courseName
 * @returns {string}
 */
export function toCourseSlug(courseName) {
  return courseName
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Parses a Marathi criterion line without rewriting, shortening, or paraphrasing it.
 * Preserves the exact distinction between "आवश्यक" and "अपेक्षित" and detects notes ("टीप :").
 * @param {string} rawLine
 * @param {number} order
 */
export function parseCriterionLine(rawLine, order) {
  const rawLineMr = rawLine.trim();
  const textMr = rawLineMr.replace(/^•\s*/u, "").trim();
  const isNote = /^टीप\s*:/u.test(textMr);

  /** @type {"आवश्यक" | "अपेक्षित" | null} */
  let marathiKeyword = null;
  /** @type {"required_aavashyak" | "expected_apekshit" | "desirable_statement"} */
  let requirementClassification = "desirable_statement";

  if (textMr.includes("आवश्यक")) {
    marathiKeyword = "आवश्यक";
    requirementClassification = "required_aavashyak";
  } else if (textMr.includes("अपेक्षित")) {
    marathiKeyword = "अपेक्षित";
    requirementClassification = "expected_apekshit";
  }

  return {
    order,
    entryType: isNote ? "note" : "criterion",
    rawLineMr,
    textMr,
    marathiKeyword,
    requirementClassification,
  };
}

/**
 * Parses duration in days from strings like "45 Days".
 * @param {string} durationText
 * @returns {number}
 */
function parseDurationDays(durationText) {
  const match = durationText.match(/^(\d+)\s+Days?$/i);
  if (!match) {
    throw new Error(`Unexpected duration format in Excel: "${durationText}"`);
  }
  return Number(match[1]);
}

/**
 * Extracts and validates the full dataset directly from the Excel workbook.
 * Throws immediately on any structural mismatch or total discrepancy.
 */
export function extractCoursesFromWorkbook(xlsxPath = path.join(PROJECT_ROOT, EXCEL_RELATIVE_PATH)) {
  if (!fs.existsSync(xlsxPath)) {
    throw new Error(`Source Excel file not found: ${xlsxPath}`);
  }

  const { sheetName, rows } = readWorksheetRows(xlsxPath, WORKSHEET_NAME);
  const rowByNumber = new Map(rows.map((r) => [r.rowNumber, r.cells]));

  const organizationHeaderMr = rowByNumber.get(1)?.A ?? "";
  const departmentHeaderMr = rowByNumber.get(2)?.A ?? "";
  const titleHeaderMr = rowByNumber.get(3)?.A ?? "";

  const headerRow = rowByNumber.get(5);
  if (!headerRow) {
    throw new Error("Expected header row at row 5 in Excel worksheet.");
  }

  for (const [col, expectedHeader] of Object.entries(EXPECTED_HEADERS)) {
    if (headerRow[col] !== expectedHeader) {
      throw new Error(
        `Header mismatch at column ${col} (row 5): expected "${expectedHeader}", found "${headerRow[col] ?? ""}"`
      );
    }
  }

  const courses = [];
  const seenSlugs = new Set();
  let excelTotalRowLabel = "";
  let excelTotalRowValue = 0;
  let foundTotalRow = false;

  for (const row of rows) {
    if (row.rowNumber <= 5) continue;

    const colA = row.cells.A ?? "";
    const colB = row.cells.B ?? "";
    const colC = row.cells.C ?? "";
    const colD = row.cells.D ?? "";
    const colE = row.cells.E ?? "";

    if (!colA && colB === "एकूण") {
      foundTotalRow = true;
      excelTotalRowLabel = colB;
      excelTotalRowValue = Number(colD);
      continue;
    }

    if (!/^\d+$/.test(colA)) {
      throw new Error(
        `Unexpected non-numeric Sr. No. at row ${row.rowNumber}: A="${colA}", B="${colB}"`
      );
    }

    const srNo = Number(colA);
    const courseName = colB.trim();
    const slug = toCourseSlug(courseName);

    if (!slug || seenSlugs.has(slug)) {
      throw new Error(`Invalid or duplicate slug "${slug}" for course "${courseName}"`);
    }
    seenSlugs.add(slug);

    const seatCapacity = Number(colD);
    if (!Number.isInteger(seatCapacity) || seatCapacity <= 0) {
      throw new Error(`Invalid seat count "${colD}" at row ${row.rowNumber}`);
    }

    const criteriaLines = colE
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (criteriaLines.length === 0) {
      throw new Error(`Missing criteria at row ${row.rowNumber} ("${courseName}")`);
    }

    const criteria = criteriaLines.map((line, index) => parseCriterionLine(line, index + 1));

    courses.push({
      courseCode: `SMKC-SKILL-${String(srNo).padStart(2, "0")}`,
      programmeCode: PROGRAMME_CODE,
      srNo,
      slug,
      courseName,
      durationOriginal: colC.trim(),
      durationDays: parseDurationDays(colC.trim()),
      seatCapacity,
      applicationLimit: seatCapacity,
      criteria,
    });
  }

  if (!foundTotalRow) {
    throw new Error('Expected Excel total row ("एकूण") was not found.');
  }

  const totalListedSeats = courses.reduce((sum, c) => sum + c.seatCapacity, 0);
  const totalCriteriaAndNotes = courses.reduce((sum, c) => sum + c.criteria.length, 0);

  if (totalListedSeats !== excelTotalRowValue) {
    throw new Error(
      `Seat sum discrepancy: computed ${totalListedSeats}, Excel total row shows ${excelTotalRowValue}`
    );
  }

  return {
    metadata: {
      sourceFile: EXCEL_RELATIVE_PATH,
      worksheetName: sheetName,
      organizationHeaderMr,
      departmentHeaderMr,
      titleHeaderMr,
      extractedAtIso: "2026-11-30T00:00:00.000Z",
      totalCourses: courses.length,
      totalListedSeats,
      totalCriteriaAndNotes,
      excelTotalRowLabel,
      excelTotalRowValue,
    },
    courses,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const catalog = extractCoursesFromWorkbook();
  const outPath = path.join(PROJECT_ROOT, OUTPUT_RELATIVE_PATH);
  fs.writeFileSync(outPath, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
  console.log(
    `Extracted ${catalog.metadata.totalCourses} courses, ${catalog.metadata.totalListedSeats} seats, and ${catalog.metadata.totalCriteriaAndNotes} criteria/notes -> ${OUTPUT_RELATIVE_PATH}`
  );
}
