import fs from "node:fs";
import path from "node:path";
import { extractCoursesFromWorkbook } from "./extract-courses.mjs";

const PROJECT_ROOT = process.cwd();
const GENERATED_JSON_PATH = path.join(PROJECT_ROOT, "src/config/courses.generated.json");
const TRANSLATIONS_TS_PATH = path.join(PROJECT_ROOT, "src/config/course-translations.ts");
const METADATA_TS_PATH = path.join(PROJECT_ROOT, "src/config/course-metadata.ts");

const EXPECTED_COURSE_COUNT = 19;
const EXPECTED_TOTAL_SEATS = 1170;
const EXPECTED_CRITERIA_COUNT = 96;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const STANDARD_TO_DEVANAGARI_REGEX = {
  "7th": /किमान\s+७\s+वी\s+उत्तीर्ण/u,
  "8th": /किमान\s+८\s+वी\s+उत्तीर्ण/u,
  "10th": /किमान\s+१०\s+वी\s+उत्तीर्ण/u,
  "12th": /किमान\s+१२\s+वी\s+उत्तीर्ण/u,
};

function assert(condition, message) {
  if (!condition) {
    throw new Error(`VALIDATION FAILED: ${message}`);
  }
}

function validateCourseDataset() {
  const fromExcel = extractCoursesFromWorkbook();
  assert(
    fs.existsSync(GENERATED_JSON_PATH),
    `Missing generated configuration file: ${GENERATED_JSON_PATH}`
  );

  const generated = JSON.parse(fs.readFileSync(GENERATED_JSON_PATH, "utf8"));

  assert(
    fromExcel.courses.length === EXPECTED_COURSE_COUNT,
    `Expected ${EXPECTED_COURSE_COUNT} courses in Excel, found ${fromExcel.courses.length}`
  );
  assert(
    fromExcel.metadata.totalListedSeats === EXPECTED_TOTAL_SEATS,
    `Expected ${EXPECTED_TOTAL_SEATS} total seats in Excel, found ${fromExcel.metadata.totalListedSeats}`
  );
  assert(
    fromExcel.metadata.totalCriteriaAndNotes === EXPECTED_CRITERIA_COUNT,
    `Expected ${EXPECTED_CRITERIA_COUNT} criteria/notes in Excel, found ${fromExcel.metadata.totalCriteriaAndNotes}`
  );

  assert(
    generated.courses.length === fromExcel.courses.length,
    `Generated course count (${generated.courses.length}) differs from Excel (${fromExcel.courses.length})`
  );

  const seenSlugs = new Set();
  let aavashyakCount = 0;
  let apekshitCount = 0;
  let noteCount = 0;

  for (let i = 0; i < fromExcel.courses.length; i += 1) {
    const excelCourse = fromExcel.courses[i];
    const genCourse = generated.courses[i];

    assert(excelCourse && genCourse, `Missing course at index ${i}`);
    assert(
      genCourse.courseName !== "एकूण",
      `Total row ("एकूण") must not be imported as a course`
    );
    assert(
      genCourse.srNo === excelCourse.srNo,
      `Sr. No. mismatch at index ${i}: ${genCourse.srNo} !== ${excelCourse.srNo}`
    );
    assert(
      genCourse.courseName === excelCourse.courseName,
      `Course name mismatch at Sr. No. ${excelCourse.srNo}`
    );
    assert(
      genCourse.durationOriginal === excelCourse.durationOriginal,
      `Duration mismatch at Sr. No. ${excelCourse.srNo}`
    );
    assert(
      genCourse.seatCapacity === excelCourse.seatCapacity,
      `Seat capacity mismatch at Sr. No. ${excelCourse.srNo}`
    );
    assert(
      SLUG_REGEX.test(genCourse.slug) && !seenSlugs.has(genCourse.slug),
      `Invalid or duplicate slug "${genCourse.slug}" at Sr. No. ${excelCourse.srNo}`
    );
    seenSlugs.add(genCourse.slug);

    assert(
      genCourse.criteria.length === excelCourse.criteria.length,
      `Criteria count mismatch at Sr. No. ${excelCourse.srNo}`
    );

    for (let j = 0; j < excelCourse.criteria.length; j += 1) {
      const ec = excelCourse.criteria[j];
      const gc = genCourse.criteria[j];
      assert(ec && gc, `Missing criterion ${j + 1} at Sr. No. ${excelCourse.srNo}`);
      assert(gc.order === ec.order, `Order mismatch at Sr. No. ${excelCourse.srNo}`);
      assert(gc.rawLineMr === ec.rawLineMr, `Raw Marathi text altered at Sr. No. ${excelCourse.srNo}`);
      assert(gc.textMr === ec.textMr, `Marathi criterion text altered at Sr. No. ${excelCourse.srNo}`);
      assert(
        gc.marathiKeyword === ec.marathiKeyword,
        `Marathi keyword distinction altered at Sr. No. ${excelCourse.srNo}`
      );
      assert(
        gc.requirementClassification === ec.requirementClassification,
        `Requirement classification mismatch at Sr. No. ${excelCourse.srNo}`
      );
      assert(gc.entryType === ec.entryType, `Entry type mismatch at Sr. No. ${excelCourse.srNo}`);

      if (gc.marathiKeyword === "आवश्यक") aavashyakCount += 1;
      if (gc.marathiKeyword === "अपेक्षित") apekshitCount += 1;
      if (gc.entryType === "note") noteCount += 1;
    }
  }

  // Verify translation file covers all 19 slugs and all 96 criterion orders with review status
  assert(
    fs.existsSync(TRANSLATIONS_TS_PATH),
    `Missing course translations file: ${TRANSLATIONS_TS_PATH}`
  );
  const translationsSource = fs.readFileSync(TRANSLATIONS_TS_PATH, "utf8");
  for (const course of fromExcel.courses) {
    assert(
      translationsSource.includes(`slug: "${course.slug}"`),
      `Missing English translation block for slug "${course.slug}"`
    );
  }
  const pendingMatches = translationsSource.match(/reviewStatus:\s*"pending_review"/g) ?? [];
  assert(
    pendingMatches.length === EXPECTED_CRITERIA_COUNT,
    `Expected ${EXPECTED_CRITERIA_COUNT} pending_review criterion translations, found ${pendingMatches.length}`
  );

  // Verify derived education metadata matches Excel criterion #1 for every course
  assert(
    fs.existsSync(METADATA_TS_PATH),
    `Missing derived course metadata file: ${METADATA_TS_PATH}`
  );
  const metadataSource = fs.readFileSync(METADATA_TS_PATH, "utf8");
  const metadataBlockRegex =
    /\{\s*slug:\s*"([^"]+)",\s*srNo:\s*(\d+),\s*educationStandard:\s*"(7th|8th|10th|12th)",\s*educationRequirementClassification:\s*"(required_aavashyak|expected_apekshit)",\s*educationMarathiKeyword:\s*"(आवश्यक|अपेक्षित)",/gu;
  const parsedMetadata = [...metadataSource.matchAll(metadataBlockRegex)];
  assert(
    parsedMetadata.length === EXPECTED_COURSE_COUNT,
    `Expected ${EXPECTED_COURSE_COUNT} derived metadata entries in course-metadata.ts, found ${parsedMetadata.length}`
  );

  for (let i = 0; i < fromExcel.courses.length; i += 1) {
    const excelCourse = fromExcel.courses[i];
    const match = parsedMetadata[i];
    assert(excelCourse && match, `Missing derived metadata match at index ${i}`);

    const [, slug, srNoStr, standard, reqClass, keyword] = match;
    const firstCriterion = excelCourse.criteria[0];
    assert(firstCriterion, `Missing criterion #1 for ${excelCourse.slug}`);

    assert(
      slug === excelCourse.slug && Number(srNoStr) === excelCourse.srNo,
      `Derived metadata slug/srNo mismatch at index ${i}: got ${slug} (#${srNoStr})`
    );
    assert(
      STANDARD_TO_DEVANAGARI_REGEX[standard].test(firstCriterion.textMr),
      `Education standard "${standard}" does not match Excel criterion "${firstCriterion.textMr}" for "${slug}"`
    );
    assert(
      reqClass === firstCriterion.requirementClassification &&
        keyword === firstCriterion.marathiKeyword,
      `Derived requirement distinction mismatch for "${slug}": expected ${firstCriterion.requirementClassification} (${firstCriterion.marathiKeyword})`
    );
  }

  console.log("Excel Course Master Data Validation PASSED:");
  console.log(`- Courses: ${generated.courses.length}`);
  console.log(`- Total Listed Seats: ${generated.metadata.totalListedSeats}`);
  console.log(`- Total Criteria & Notes: ${generated.metadata.totalCriteriaAndNotes}`);
  console.log(`- Distinct Unique Slugs: ${seenSlugs.size}`);
  console.log(`- Criteria containing "आवश्यक": ${aavashyakCount}`);
  console.log(`- Criteria containing "अपेक्षित": ${apekshitCount}`);
  console.log(`- Explicit Notes ("टीप :"): ${noteCount}`);
  console.log(`- English Translations Marked for Review: ${pendingMatches.length}`);
  console.log(`- Derived Education Metadata Validated Against Excel: ${parsedMetadata.length}`);
}

validateCourseDataset();
