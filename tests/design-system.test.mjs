import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function collectKeyPaths(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...collectKeyPaths(v, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

describe("Phase 1.1 Design System & Bilingual Integrity", () => {
  it("preserves the unmodified 725x725 official SMKC logo in public/logos/smkc-logo.png", () => {
    const publicLogo = path.join(process.cwd(), "public/logos/smkc-logo.png");
    const refLogo = path.join(process.cwd(), "references/design/SMKC_NEW_LOGO_PNG.png");

    assert.equal(fs.existsSync(publicLogo), true);
    assert.equal(fs.existsSync(refLogo), true);

    const publicBytes = fs.readFileSync(publicLogo);
    const refBytes = fs.readFileSync(refLogo);
    assert.equal(publicBytes.equals(refBytes), true);

    // PNG IHDR width/height bytes 16..23
    const width = publicBytes.readUInt32BE(16);
    const height = publicBytes.readUInt32BE(20);
    assert.equal(width, 725);
    assert.equal(height, 725);
  });

  it("keeps mr.json and en.json translation dictionaries completely symmetric", () => {
    const mr = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "src/translations/mr.json"), "utf8")
    );
    const en = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "src/translations/en.json"), "utf8")
    );

    assert.deepEqual(collectKeyPaths(mr), collectKeyPaths(en));
  });

  it("maintains centralized CSS design tokens and approved public navigation only", () => {
    const tokens = fs.readFileSync(
      path.join(process.cwd(), "src/styles/tokens.css"),
      "utf8"
    );
    assert.match(tokens, /--smkc-red-primary:\s*#be3426/i);
    assert.match(tokens, /--smkc-red-dark:\s*#a92f23/i);
    assert.match(tokens, /--smkc-gold-accent:\s*#d8b62d/i);
    assert.match(tokens, /--smkc-text-primary:\s*#203044/i);

    const nav = fs.readFileSync(
      path.join(process.cwd(), "src/config/navigation.config.ts"),
      "utf8"
    );
    assert.match(nav, /home/);
    assert.match(nav, /apply-online/);
    assert.match(nav, /track-application/);
    assert.match(nav, /contact-us/);
    assert.doesNotMatch(nav, /about-department|skill-training/i);
  });
});
