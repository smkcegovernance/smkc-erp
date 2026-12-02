import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { COURSE_DERIVED_METADATA } from "../src/config/course-metadata.ts";
import { COURSE_ENGLISH_TRANSLATIONS } from "../src/config/course-translations.ts";
import {
  DOCUMENT_FRAMEWORK_CONFIG,
  buildEducationalProofDocument,
  getCourseDocumentRequirements,
} from "../src/config/document-requirements.ts";
import { assembleCourseDetailViewModel } from "../src/lib/courses/course-detail-builder.ts";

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

const ALL_COURSE_DETAILS = CATALOG_JSON.courses.map((course) => {
  const metadata = METADATA_BY_SLUG.get(course.slug);
  const translation = TRANSLATION_BY_SLUG.get(course.slug);
  assert.ok(metadata, `Missing derived metadata for ${course.slug}`);
  assert.ok(translation, `Missing English translation for ${course.slug}`);

  const docs = getCourseDocumentRequirements(
    metadata.educationStandard,
    metadata.educationRequirementClassification,
    DOCUMENT_FRAMEWORK_CONFIG
  );

  return assembleCourseDetailViewModel(
    course,
    metadata,
    translation,
    docs,
    DOCUMENT_FRAMEWORK_CONFIG.higherQualificationSubstitution
  );
});

describe("Phase 1.3 Dynamic Course Detail & Document Configuration", () => {
  it("builds complete view models for all 19 courses and preserves all 96 criteria/notes", () => {
    assert.equal(ALL_COURSE_DETAILS.length, 19);

    let totalCriteriaAndNotes = 0;
    let totalSeats = 0;
    let aavashyakCount = 0;
    let apekshitCount = 0;
    let noteCount = 0;

    for (let idx = 0; idx < ALL_COURSE_DETAILS.length; idx += 1) {
      const detail = ALL_COURSE_DETAILS[idx];
      const excelCourse = CATALOG_JSON.courses[idx];

      assert.equal(detail.srNo, idx + 1);
      assert.equal(detail.slug, excelCourse.slug);
      assert.equal(detail.courseName, excelCourse.courseName);
      assert.equal(detail.durationDays, excelCourse.durationDays);
      assert.equal(detail.seatCapacity, excelCourse.seatCapacity);
      assert.equal(detail.allCriteria.length, excelCourse.criteria.length);

      totalSeats += detail.seatCapacity;
      totalCriteriaAndNotes += detail.allCriteria.length;

      for (let c = 0; c < detail.allCriteria.length; c += 1) {
        const mapped = detail.allCriteria[c];
        const raw = excelCourse.criteria[c];
        assert.equal(mapped.order, raw.order);
        assert.equal(mapped.rawLineMr, raw.rawLineMr);
        assert.equal(mapped.textMr, raw.textMr);
        assert.equal(mapped.marathiKeyword, raw.marathiKeyword);
        assert.equal(mapped.englishReviewStatus, "pending_review");
        assert.ok(mapped.textEn.length > 0);

        if (mapped.marathiKeyword === "आवश्यक") aavashyakCount += 1;
        if (mapped.marathiKeyword === "अपेक्षित") apekshitCount += 1;
        if (mapped.entryType === "note") noteCount += 1;
      }
    }

    assert.equal(totalSeats, 1170);
    assert.equal(totalCriteriaAndNotes, 96);
    assert.equal(aavashyakCount, 14);
    assert.equal(apekshitCount, 11);
    assert.equal(noteCount, 1);
  });

  it("isolates Driving course legal note cleanly while preserving exact Marathi wording", () => {
    const driving = ALL_COURSE_DETAILS.find((c) => c.slug === "driving");
    assert.ok(driving);
    assert.equal(driving.generalCriteria.length, 5);
    assert.equal(driving.specialNotes.length, 1);
    assert.equal(driving.specialNotes[0].order, 6);
    assert.equal(driving.specialNotes[0].entryType, "note");
    assert.equal(
      driving.specialNotes[0].textMr,
      "टीप : वाहन परवाना व इतर कायदेशीर अटी मोटार वाहन कायद्यानुसार पूर्ण करणे आवश्यक राहील."
    );
    assert.equal(
      driving.specialNotes[0].requirementClassification,
      "required_aavashyak"
    );
  });

  it("maps educational proof dynamically and avoids marking अपेक्षित criteria as mandatory", () => {
    const countsByStandard = { "7th": 0, "8th": 0, "10th": 0, "12th": 0 };

    for (const detail of ALL_COURSE_DETAILS) {
      countsByStandard[detail.educationStandard] += 1;
      const eduDoc = detail.documentRequirements.find(
        (doc) => doc.isDynamicEducationProof
      );
      assert.ok(eduDoc, `Missing educational document for ${detail.slug}`);

      if (
        detail.educationRequirementClassification === "expected_apekshit"
      ) {
        assert.notEqual(eduDoc.status, "proposed_mandatory");
        assert.equal(eduDoc.status, "pending_confirmation");
      } else {
        assert.equal(eduDoc.status, "proposed_mandatory");
      }

      if (detail.educationStandard === "12th") {
        assert.match(eduDoc.titleEn, /HSC/i);
      } else if (detail.educationStandard === "10th") {
        assert.match(eduDoc.titleEn, /SSC/i);
      } else if (detail.educationStandard === "8th") {
        assert.match(eduDoc.titleEn, /8th Standard/i);
      } else {
        assert.match(eduDoc.titleEn, /7th Standard/i);
      }
    }

    assert.deepEqual(countsByStandard, {
      "7th": 5,
      "8th": 6,
      "10th": 4,
      "12th": 4,
    });
  });

  it("keeps higher qualification substitution configurable and includes all proposed document groups", () => {
    assert.equal(
      DOCUMENT_FRAMEWORK_CONFIG.higherQualificationSubstitution,
      "pending_departmental_decision"
    );

    const configurableDoc = buildEducationalProofDocument(
      "10th",
      "required_aavashyak",
      {
        ...DOCUMENT_FRAMEWORK_CONFIG,
        higherQualificationSubstitution: "allowed",
      }
    );
    assert.equal(configurableDoc.higherQualificationPolicy, "allowed");

    const tally = ALL_COURSE_DETAILS.find((c) => c.slug === "tally-basic");
    assert.ok(tally);

    const byId = new Map(tally.documentRequirements.map((d) => [d.id, d]));
    assert.equal(byId.get("doc-identity-aadhaar")?.status, "proposed_mandatory");
    assert.equal(byId.get("doc-identity-secondary")?.status, "optional");
    assert.equal(byId.get("doc-age-lc-or-birth")?.status, "pending_confirmation");

    const residence = byId.get("doc-residence-smkc");
    assert.equal(residence?.status, "pending_confirmation");
    assert.deepEqual(residence?.alternativesEn, [
      "Ration Card",
      "Electricity Bill",
      "House Tax Receipt",
      "Residence Certificate",
    ]);

    assert.equal(byId.get("doc-other-photos")?.status, "pending_confirmation");
    assert.equal(byId.get("doc-other-undertaking")?.status, "proposed_mandatory");
    assert.equal(byId.get("doc-other-bank-passbook")?.status, "conditional");
    assert.equal(byId.get("doc-other-income")?.status, "conditional");
    assert.equal(byId.get("doc-other-ration-category")?.status, "conditional");
    assert.equal(byId.get("doc-other-caste")?.status, "conditional");
  });
});
