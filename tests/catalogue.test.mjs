import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  computeProgrammeSummaryStats,
  filterCourseCatalogue,
  normalizeSearchQuery,
} from "../src/lib/courses/catalogue-filter.ts";
import { COURSE_DERIVED_METADATA } from "../src/config/course-metadata.ts";
import { COURSE_ENGLISH_TRANSLATIONS } from "../src/config/course-translations.ts";

const CATALOG_JSON = JSON.parse(
  fs.readFileSync(
    path.join(process.cwd(), "src/config/courses.generated.json"),
    "utf8"
  )
);

const METADATA_BY_SLUG = new Map(
  COURSE_DERIVED_METADATA.map((item) => [item.slug, item])
);
const TRANSLATION_BY_SLUG = new Map(
  COURSE_ENGLISH_TRANSLATIONS.map((item) => [item.slug, item])
);

const CATALOGUE_ITEMS = CATALOG_JSON.courses.map((course) => {
  const meta = METADATA_BY_SLUG.get(course.slug);
  const tr = TRANSLATION_BY_SLUG.get(course.slug);
  const firstCriterion = course.criteria[0];
  const firstCriterionEn = tr?.criteriaEn.find((item) => item.order === 1);

  assert.ok(meta, `Missing derived metadata for ${course.slug}`);
  assert.ok(firstCriterion, `Missing first criterion for ${course.slug}`);

  return {
    courseCode: course.courseCode,
    srNo: course.srNo,
    slug: course.slug,
    courseName: course.courseName,
    courseLabelMr: meta.courseLabelMr,
    labelMrReviewStatus: meta.labelMrReviewStatus,
    durationOriginal: course.durationOriginal,
    durationDays: course.durationDays,
    durationMr: tr?.durationMr ?? course.durationOriginal,
    durationEn: tr?.durationEn ?? course.durationOriginal,
    seatCapacity: course.seatCapacity,
    educationStandard: meta.educationStandard,
    educationCriterionMr: firstCriterion.textMr,
    educationCriterionEn: firstCriterionEn?.textEn ?? firstCriterion.textMr,
    educationEnReviewStatus: firstCriterionEn?.reviewStatus ?? "pending_review",
    educationRequirementClassification: meta.educationRequirementClassification,
    educationMarathiKeyword: meta.educationMarathiKeyword,
    iconKey: meta.iconKey,
  };
});

describe("Phase 1.2 Course Catalogue & Filtering Logic", () => {
  it("computes exact programme statistics (19 courses, 1,170 seats, 30-45 days)", () => {
    const stats = computeProgrammeSummaryStats(CATALOGUE_ITEMS);
    assert.equal(stats.totalCourses, 19);
    assert.equal(stats.totalListedSeats, 1170);
    assert.equal(stats.minDurationDays, 30);
    assert.equal(stats.maxDurationDays, 45);
  });

  it("normalizes search whitespace and supports case-insensitive English & Marathi search", () => {
    assert.equal(normalizeSearchQuery("  Tally   Basic "), "tally basic");

    const tally = filterCourseCatalogue(CATALOGUE_ITEMS, {
      query: "  tAlLy   basic ",
      education: "all",
      duration: "all",
    });
    assert.deepEqual(
      tally.map((c) => c.slug),
      ["tally-basic"]
    );

    const marathiTailoring = filterCourseCatalogue(CATALOGUE_ITEMS, {
      query: "शिवणकाम",
      education: "all",
      duration: "all",
    });
    assert.deepEqual(
      marathiTailoring.map((c) => c.slug),
      ["tailoring"]
    );

    const embroidery = filterCourseCatalogue(CATALOGUE_ITEMS, {
      query: "embroidery",
      education: "all",
      duration: "all",
    });
    assert.deepEqual(
      embroidery.map((c) => c.srNo),
      [10, 11]
    );
  });

  it("filters by educational criterion accurately while preserving Excel Sr. No. order", () => {
    const seventh = filterCourseCatalogue(CATALOGUE_ITEMS, {
      query: "",
      education: "7th",
      duration: "all",
    });
    const eighth = filterCourseCatalogue(CATALOGUE_ITEMS, {
      query: "",
      education: "8th",
      duration: "all",
    });
    const tenth = filterCourseCatalogue(CATALOGUE_ITEMS, {
      query: "",
      education: "10th",
      duration: "all",
    });
    const twelfth = filterCourseCatalogue(CATALOGUE_ITEMS, {
      query: "",
      education: "12th",
      duration: "all",
    });

    assert.deepEqual(
      seventh.map((c) => c.srNo),
      [6, 7, 10, 11, 19]
    );
    assert.deepEqual(
      eighth.map((c) => c.srNo),
      [8, 13, 14, 16, 17, 18]
    );
    assert.deepEqual(
      tenth.map((c) => c.srNo),
      [3, 4, 5, 9]
    );
    assert.deepEqual(
      twelfth.map((c) => c.srNo),
      [1, 2, 12, 15]
    );
    assert.equal(
      seventh.length + eighth.length + tenth.length + twelfth.length,
      19
    );
  });

  it("filters by duration and combines search + education + duration filters", () => {
    const fortyFive = filterCourseCatalogue(CATALOGUE_ITEMS, {
      query: "",
      education: "all",
      duration: "45",
    });
    assert.deepEqual(
      fortyFive.map((c) => c.srNo),
      [1, 3, 5, 9]
    );

    const thirty = filterCourseCatalogue(CATALOGUE_ITEMS, {
      query: "",
      education: "all",
      duration: "30",
    });
    assert.equal(thirty.length, 15);

    const combined = filterCourseCatalogue(CATALOGUE_ITEMS, {
      query: "tally",
      education: "12th",
      duration: "45",
    });
    assert.deepEqual(
      combined.map((c) => c.slug),
      ["tally-basic"]
    );

    const empty = filterCourseCatalogue(CATALOGUE_ITEMS, {
      query: "nonexistent-course-xyz",
      education: "all",
      duration: "all",
    });
    assert.equal(empty.length, 0);

    const reset = filterCourseCatalogue(CATALOGUE_ITEMS, {
      query: "",
      education: "all",
      duration: "all",
    });
    assert.equal(reset.length, 19);
    assert.deepEqual(
      reset.map((c) => c.srNo),
      Array.from({ length: 19 }, (_, idx) => idx + 1)
    );
  });

  it("keeps derived Marathi labels and English translations marked pending_review", () => {
    for (const item of CATALOGUE_ITEMS) {
      assert.equal(item.labelMrReviewStatus, "pending_review");
      assert.equal(item.educationEnReviewStatus, "pending_review");
    }
  });
});
