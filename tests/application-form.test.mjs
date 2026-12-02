import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { COURSE_DERIVED_METADATA } from "../src/config/course-metadata.ts";
import { COURSE_ENGLISH_TRANSLATIONS } from "../src/config/course-translations.ts";
import {
  DOCUMENT_FRAMEWORK_CONFIG,
  getCourseDocumentRequirements,
} from "../src/config/document-requirements.ts";
import { assembleCourseDetailViewModel } from "../src/lib/courses/course-detail-builder.ts";
import {
  EDUCATION_LEVEL_OPTIONS,
  SYNTHETIC_SAMPLE_ATTACHMENTS,
  buildCourseApplicationFormDefinition,
  createInitialApplicationFormState,
  createSyntheticDemoState,
} from "../src/config/application-form.config.ts";
import { isDevelopmentFormPreviewEnabled } from "../src/lib/env/preview-guard.ts";
import {
  buildApplicationPreviewSummary,
  calculateAgeFromIsoDate,
  createMockAttachmentRecord,
  isValidEmailSyntax,
  isValidMobileFormat,
  isValidPinCodeFormat,
  validateDocumentAndDeclarationSection,
  validateEligibilitySection,
  validatePersonalSection,
  validateResidentialSection,
  validateStep,
  validateSyntheticAttachment,
} from "../src/validations/application-form.ts";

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

const ALL_DETAILS = CATALOG_JSON.courses.map((course) => {
  const metadata = METADATA_BY_SLUG.get(course.slug);
  const translation = TRANSLATION_BY_SLUG.get(course.slug);
  assert.ok(metadata);
  assert.ok(translation);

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

const EDUCATION_LABEL_MAP = new Map(
  EDUCATION_LEVEL_OPTIONS.map((o) => [
    o.value,
    { mr: o.labelMr, en: o.labelEn },
  ])
);

describe("Phase 1.4 Dynamic Application Form Configuration & Validation", () => {
  it("builds dynamic application definitions for all 19 courses while preserving criteria & Driving note separation", () => {
    assert.equal(ALL_DETAILS.length, 19);

    let totalQuestions = 0;

    for (const detail of ALL_DETAILS) {
      const formDef = buildCourseApplicationFormDefinition(detail);
      assert.equal(formDef.course.slug, detail.slug);
      assert.equal(formDef.eligibilityQuestions.length, detail.generalCriteria.length);
      assert.equal(formDef.higherQualificationPolicy, "pending_departmental_decision");
      assert.equal(formDef.declaration.versionStatus, "provisional");

      totalQuestions += formDef.eligibilityQuestions.length;

      // Order 1 must always be linked to Criterion #1 educational level prompt
      const firstQ = formDef.eligibilityQuestions[0];
      assert.ok(firstQ);
      assert.equal(firstQ.criterionId, `${detail.courseCode}-CR-1`);
      assert.equal(firstQ.responseType, "education_level");
      assert.equal(firstQ.textMr, detail.educationCriterionMr);

      if (detail.educationRequirementClassification === "expected_apekshit") {
        assert.equal(firstQ.approvalStatus, "pending_departmental_decision");
      } else {
        assert.equal(firstQ.approvalStatus, "proposed_departmental_requirement");
      }
    }

    // 95 criteria become questions; Driving criterion #6 (note) stays separate
    assert.equal(totalQuestions, 95);

    const driving = ALL_DETAILS.find((c) => c.slug === "driving");
    assert.ok(driving);
    const drivingDef = buildCourseApplicationFormDefinition(driving);
    assert.equal(drivingDef.eligibilityQuestions.length, 5);
    assert.equal(driving.specialNotes.length, 1);
    assert.equal(
      driving.specialNotes[0].textMr,
      "टीप : वाहन परवाना व इतर कायदेशीर अटी मोटार वाहन कायद्यानुसार पूर्ण करणे आवश्यक राहील."
    );
  });

  it("validates course-specific educational document mappings and keeps conditional docs optional", () => {
    const tailoring = ALL_DETAILS.find((c) => c.slug === "tailoring");
    const tally = ALL_DETAILS.find((c) => c.slug === "tally-basic");
    assert.ok(tailoring);
    assert.ok(tally);

    const tailoringDef = buildCourseApplicationFormDefinition(tailoring);
    const tallyDef = buildCourseApplicationFormDefinition(tally);

    const tailoringEduDoc = tailoringDef.documentItems.find(
      (d) => d.isDynamicEducationProof
    );
    const tallyEduDoc = tallyDef.documentItems.find(
      (d) => d.isDynamicEducationProof
    );

    assert.equal(tailoringEduDoc?.id, "doc-education-7th");
    assert.equal(tailoringEduDoc?.status, "pending_confirmation");

    assert.equal(tallyEduDoc?.id, "doc-education-12th");
    assert.equal(tallyEduDoc?.status, "proposed_mandatory");

    const conditionals = tallyDef.documentItems.filter(
      (d) => d.status === "conditional"
    );
    assert.equal(conditionals.length, 4);
  });

  it("calculates age accurately, rejects future and invalid calendar dates, and imposes zero unapproved cutoff", () => {
    const refDate = new Date(2026, 11, 1); // 2026-12-01 local date

    const validBeforeBday = calculateAgeFromIsoDate("2000-12-15", refDate);
    assert.equal(validBeforeBday.valid, true);
    assert.equal(validBeforeBday.ageYears, 25);

    const validOnBday = calculateAgeFromIsoDate("2000-12-01", refDate);
    assert.equal(validOnBday.valid, true);
    assert.equal(validOnBday.ageYears, 26);

    const futureDob = calculateAgeFromIsoDate("2027-01-01", refDate);
    assert.equal(futureDob.valid, false);
    assert.equal(futureDob.isFuture, true);
    assert.equal(futureDob.errorKey, "future_date");

    const invalidCalendar = calculateAgeFromIsoDate("2025-02-30", refDate);
    assert.equal(invalidCalendar.valid, false);
    assert.equal(invalidCalendar.errorKey, "invalid_date_format");
  });

  it("validates personal, residential, eligibility, and synthetic attachment rules cleanly", () => {
    assert.equal(isValidMobileFormat("9000000000"), true);
    assert.equal(isValidMobileFormat("12345"), false);
    assert.equal(isValidEmailSyntax(""), true);
    assert.equal(isValidEmailSyntax("sample.user@example.invalid"), true);
    assert.equal(isValidEmailSyntax("invalid-email"), false);
    assert.equal(isValidPinCodeFormat("416416"), true);
    assert.equal(isValidPinCodeFormat("4164"), false);

    const emptyState = createInitialApplicationFormState();
    const badPersonal = validatePersonalSection(emptyState);
    assert.equal(badPersonal.valid, false);
    assert.equal(badPersonal.fieldErrors.fullName, "required");
    assert.equal(badPersonal.fieldErrors.mobileNumber, "required");

    const badResidential = validateResidentialSection(emptyState);
    assert.equal(badResidential.valid, false);
    assert.equal(badResidential.fieldErrors.city, "required");
    assert.equal(badResidential.fieldErrors.pinCode, "required");

    const validPdf = SYNTHETIC_SAMPLE_ATTACHMENTS["doc-education-12th"];
    assert.ok(validPdf);
    assert.equal(validateSyntheticAttachment(validPdf), null);
    assert.equal(
      validateSyntheticAttachment({
        fileName: "script.exe",
        sizeBytes: 1000,
        mimeType: "application/x-msdownload",
      }),
      "invalid_mock_file_type"
    );
    assert.equal(
      validateSyntheticAttachment({
        fileName: "oversized.pdf",
        sizeBytes: 10 * 1024 * 1024,
        mimeType: "application/pdf",
      }),
      "invalid_mock_file_size"
    );
  });

  it("supports complete multi-step demo state, preview mapping, and non-blocking अपेक्षित responses", () => {
    const tailoring = ALL_DETAILS.find((c) => c.slug === "tailoring");
    assert.ok(tailoring);
    const formDef = buildCourseApplicationFormDefinition(tailoring);

    const baseState = createInitialApplicationFormState();
    const demoPatch = createSyntheticDemoState(
      tailoring,
      formDef.eligibilityQuestions
    );
    const sampleDoc = createMockAttachmentRecord(
      "doc-education-7th",
      SYNTHETIC_SAMPLE_ATTACHMENTS["doc-education-7th"]
    );

    const completedState = {
      ...baseState,
      ...demoPatch,
      personal: demoPatch.personal,
      residential: demoPatch.residential,
      eligibilityResponses: {
        ...demoPatch.eligibilityResponses,
        // Even a "no" answer on an criterion must NOT auto-reject technical step navigation
        [formDef.eligibilityQuestions[0].criterionId]: {
          answer: "no",
          selectedEducation: "below_7th",
        },
      },
      mockAttachments: {
        "doc-education-7th": sampleDoc,
      },
      declarationAccepted: true,
    };

    assert.equal(
      validatePersonalSection(completedState).valid,
      true
    );
    assert.equal(
      validateResidentialSection(completedState).valid,
      true
    );
    assert.equal(
      validateEligibilitySection(completedState, formDef.eligibilityQuestions).valid,
      true
    );
    assert.equal(
      validateDocumentAndDeclarationSection(completedState).valid,
      true
    );
    assert.equal(
      validateStep("preview", completedState, formDef.eligibilityQuestions).valid,
      true
    );

    const preview = buildApplicationPreviewSummary(
      tailoring,
      formDef.eligibilityQuestions,
      completedState,
      EDUCATION_LABEL_MAP,
      new Date(2026, 11, 1)
    );

    assert.equal(preview.courseName, "Tailoring");
    assert.equal(preview.calculatedAgeYears, 25);
    assert.equal(preview.documentRows.length, tailoring.documentRequirements.length);
    assert.equal(
      preview.documentRows.find((d) => d.id === "doc-education-7th")?.attachment
        ?.fileName,
      "demo-7th-marksheet-sample.pdf"
    );
    assert.equal(preview.declarationAccepted, true);
  });

  it("restricts development-only application form access outside development mode", () => {
    assert.equal(
      isDevelopmentFormPreviewEnabled({ nodeEnv: "development" }),
      true
    );
    assert.equal(
      isDevelopmentFormPreviewEnabled({
        nodeEnv: "development",
        disableFlag: "true",
      }),
      false
    );
    assert.equal(
      isDevelopmentFormPreviewEnabled({ nodeEnv: "production" }),
      false
    );
    assert.equal(
      isDevelopmentFormPreviewEnabled({ nodeEnv: "test" }),
      false
    );
    assert.equal(
      isDevelopmentFormPreviewEnabled({ nodeEnv: undefined }),
      false
    );
  });
});
