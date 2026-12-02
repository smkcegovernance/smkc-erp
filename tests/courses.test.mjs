import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { extractCoursesFromWorkbook } from "../scripts/extract-courses.mjs";

const GENERATED_PATH = path.join(process.cwd(), "src/config/courses.generated.json");

describe("Excel Course Master Data Integrity", () => {
  it("extracts exactly 19 courses, 1,170 seats, and 96 criteria/notes matching Excel", () => {
    const excelData = extractCoursesFromWorkbook();
    const generated = JSON.parse(fs.readFileSync(GENERATED_PATH, "utf8"));

    assert.equal(excelData.courses.length, 19);
    assert.equal(excelData.metadata.totalListedSeats, 1170);
    assert.equal(excelData.metadata.totalCriteriaAndNotes, 96);
    assert.deepEqual(generated.courses, excelData.courses);
  });

  it("does not import the Excel total row (एकूण) and preserves unique slugs", () => {
    const generated = JSON.parse(fs.readFileSync(GENERATED_PATH, "utf8"));
    const slugs = new Set();

    for (const course of generated.courses) {
      assert.notEqual(course.courseName, "एकूण");
      assert.match(course.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.equal(slugs.has(course.slug), false, `Duplicate slug: ${course.slug}`);
      slugs.add(course.slug);
    }
    assert.equal(slugs.size, 19);
  });

  it("preserves आवश्यक vs अपेक्षित distinction and Driving note", () => {
    const generated = JSON.parse(fs.readFileSync(GENERATED_PATH, "utf8"));
    let aavashyak = 0;
    let apekshit = 0;
    let notes = 0;

    for (const course of generated.courses) {
      for (const criterion of course.criteria) {
        if (criterion.marathiKeyword === "आवश्यक") aavashyak += 1;
        if (criterion.marathiKeyword === "अपेक्षित") apekshit += 1;
        if (criterion.entryType === "note") notes += 1;
      }
    }

    assert.equal(aavashyak, 14);
    assert.equal(apekshit, 11);
    assert.equal(notes, 1);

    const driving = generated.courses.find((c) => c.srNo === 18);
    assert.ok(driving);
    assert.equal(driving.criteria.length, 6);
    assert.equal(driving.criteria[5].entryType, "note");
    assert.match(driving.criteria[5].textMr, /^टीप\s*:/u);
  });
});
