import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { buildCourseEligibilityQuestions } from "../src/config/application-form.config.ts";
import {
  DEFAULT_PROGRAMME_CODE,
  CONFIGURED_PROGRAMMES,
} from "../src/config/programme.config.ts";
import {
  VERIFICATION_STATUS_CODES,
  getVerificationStatusConfig,
} from "../src/config/scrutiny.config.ts";
import {
  computeCourseApplicationBreakdown,
  computeProgrammeDashboardMetrics,
} from "../src/lib/admin/admin-portal-analytics.ts";
import {
  applyAcceptApplicationDecision,
  applyRejectApplicationDecision,
  applyStartScrutinyDecision,
  buildAdminScrutinyRecord,
  computeScrutinySummary,
  getAllowedCriterionVerificationStatuses,
  getAllowedDocumentVerificationStatuses,
  isScrutinyTransitionAllowed,
  updateCriterionVerification,
  updateDocumentVerification,
  validateRejectionReason,
} from "../src/lib/admin/scrutiny-logic.ts";
import {
  isSafeInternalRoutePath,
  resolveSafeBackDestination,
} from "../src/lib/navigation/safe-back-navigation.ts";
import { isDevelopmentFormPreviewEnabled } from "../src/lib/env/preview-guard.ts";
import {
  SYNTHETIC_SCRUTINY_DETAILS_BY_REF,
  SYNTHETIC_TRACKING_RECORDS,
} from "../src/mocks/application-fixtures.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const CATALOG_JSON = JSON.parse(
  fs.readFileSync(
    path.join(ROOT_DIR, "src/config/courses.generated.json"),
    "utf8"
  )
);
const EN_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, "src/translations/en.json"), "utf8")
);
const MR_JSON = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, "src/translations/mr.json"), "utf8")
);

function buildTestCourseViewModel(rawCourse) {
  const generalCriteria = rawCourse.criteria
    .filter((c) => c.entryType === "criterion")
    .map((c) => ({ ...c, textEn: c.textMr, englishReviewStatus: "pending_review" }));
  const specialNotes = rawCourse.criteria
    .filter((c) => c.entryType === "note")
    .map((c) => ({ ...c, textEn: c.textMr, englishReviewStatus: "pending_review" }));

  const eduStandard =
    rawCourse.slug === "tailoring"
      ? "7th"
      : rawCourse.slug === "driving"
        ? "8th"
        : rawCourse.slug === "generative-ai" || rawCourse.slug === "tally-basic"
          ? "12th"
          : "10th";

  const eduClassification =
    eduStandard === "7th" || eduStandard === "8th"
      ? "expected_apekshit"
      : "required_aavashyak";

  const docRequirements = [
    {
      id: "doc-identity-aadhaar",
      category: "identity_age",
      status: "proposed_mandatory",
      titleMr: "आधार कार्ड",
      titleEn: "Aadhaar Card",
      descriptionMr: "प्रस्तावित",
      descriptionEn: "Proposed",
    },
    {
      id: `doc-education-${eduStandard}`,
      category: "education",
      status:
        eduClassification === "expected_apekshit"
          ? "pending_confirmation"
          : "proposed_mandatory",
      titleMr: `${eduStandard} गुणपत्रिका`,
      titleEn: `${eduStandard} Marksheet`,
      descriptionMr: "शैक्षणिक",
      descriptionEn: "Education",
    },
    {
      id: "doc-residence-smkc",
      category: "residence",
      status: "pending_confirmation",
      titleMr: "रहिवासी पुरावा",
      titleEn: "Residence Proof",
      descriptionMr: "रहिवासी",
      descriptionEn: "Residence",
    },
    {
      id: "doc-other-caste",
      category: "other",
      status: "conditional",
      titleMr: "जात प्रमाणपत्र",
      titleEn: "Caste Certificate",
      descriptionMr: "अटीसापेक्ष",
      descriptionEn: "Conditional",
    },
  ];

  return {
    ...rawCourse,
    courseLabelMr: rawCourse.courseName,
    labelMrReviewStatus: "pending_review",
    durationMr: rawCourse.durationOriginal,
    durationEn: rawCourse.durationOriginal,
    educationStandard: eduStandard,
    educationCriterionMr: rawCourse.criteria[0]?.textMr ?? "",
    educationCriterionEn: rawCourse.criteria[0]?.textMr ?? "",
    educationEnReviewStatus: "pending_review",
    educationRequirementClassification: eduClassification,
    educationMarathiKeyword:
      eduClassification === "expected_apekshit" ? "अपेक्षित" : "आवश्यक",
    iconKey: "accounting",
    allCriteria: [...generalCriteria, ...specialNotes],
    generalCriteria,
    specialNotes,
    higherQualificationPolicy: "pending_departmental_decision",
    documentRequirements: docRequirements,
  };
}

function buildAllScrutinyRecords() {
  const courses = CATALOG_JSON.courses.map(buildTestCourseViewModel);
  const bySlug = new Map(courses.map((c) => [c.slug, c]));

  const records = SYNTHETIC_TRACKING_RECORDS.map((tracking) => {
    const course = bySlug.get(tracking.courseSlug);
    const seed = SYNTHETIC_SCRUTINY_DETAILS_BY_REF[tracking.applicationNumber];
    const questions = buildCourseEligibilityQuestions(course);
    return buildAdminScrutinyRecord(tracking, course, questions, seed);
  });

  return { courses, records };
}

describe("Phase 1.7 Admin Application Scrutiny, Mock Decision & Common Navigation", () => {
  it("resolves valid canonical synthetic scrutiny details cleanly and excludes real PII", () => {
    const { records } = buildAllScrutinyRecords();
    assert.equal(records.length, 4);

    for (const rec of records) {
      assert.match(rec.tracking.applicationNumber, /^DEMO-SMKC-2026-00000[1-4]$/);
      assert.ok(rec.eligibilityItems.length > 0);
      assert.ok(rec.documentItems.length > 0);
      assert.ok(rec.decisionHistory.length >= 1);

      const serialized = JSON.stringify(rec.profile);
      assert.equal(/\b\d{12}\b/.test(serialized), false);
      assert.match(rec.profile.emailSynthetic, /\.invalid$/);
      assert.match(rec.profile.mobileMasked, /XXXXXX/);
    }

    assert.equal(
      SYNTHETIC_SCRUTINY_DETAILS_BY_REF["INVALID-REF-999"],
      undefined
    );
  });

  it("preserves Driving course Motor Vehicles Act legal note separately from Yes/No questions", () => {
    const { records } = buildAllScrutinyRecords();
    const driving = records.find(
      (r) => r.tracking.courseSlug === "driving"
    );
    assert.ok(driving);
    assert.equal(driving.eligibilityItems.length, 5);
    assert.ok(driving.drivingLegalNoteMr?.includes("मोटार वाहन कायद्यानुसार"));
    assert.equal(
      driving.eligibilityItems.some((item) =>
        item.textMr.includes("मोटार वाहन कायद्यानुसार")
      ),
      false
    );
  });

  it("enforces verification status restrictions (NOT_APPLICABLE excluded on आवश्यक and proposed_mandatory)", () => {
    assert.deepEqual(VERIFICATION_STATUS_CODES, [
      "PENDING",
      "VERIFIED",
      "DISCREPANCY",
      "NOT_APPLICABLE",
    ]);

    for (const code of VERIFICATION_STATUS_CODES) {
      const cfg = getVerificationStatusConfig(code);
      assert.ok(cfg.labelEn.length > 0 && cfg.labelMr.length > 0);
    }

    assert.equal(
      getAllowedCriterionVerificationStatuses("required_aavashyak").includes(
        "NOT_APPLICABLE"
      ),
      false
    );
    assert.equal(
      getAllowedCriterionVerificationStatuses("expected_apekshit").includes(
        "NOT_APPLICABLE"
      ),
      true
    );
    assert.equal(
      getAllowedDocumentVerificationStatuses("proposed_mandatory").includes(
        "NOT_APPLICABLE"
      ),
      false
    );
    assert.equal(
      getAllowedDocumentVerificationStatuses("conditional").includes(
        "NOT_APPLICABLE"
      ),
      true
    );
  });

  it("computes dynamic ScrutinySummary counts and enforces remark length bounds cleanly", () => {
    const { records } = buildAllScrutinyRecords();
    let rec = records[0];
    assert.equal(rec.tracking.status, "SUBMITTED");

    const beforeStartUpdate = updateCriterionVerification(
      rec,
      "SMKC-SKILL-01-CR-1",
      "VERIFIED",
      "Verified during demo"
    );
    assert.equal(beforeStartUpdate.eligibilityItems[0].verificationStatus, "VERIFIED");

    const longRemark = "R".repeat(350);
    rec = updateDocumentVerification(
      beforeStartUpdate,
      "doc-identity-aadhaar",
      "VERIFIED",
      longRemark
    );
    assert.equal(rec.documentItems[0].remarks.length, 300);

    const summary = computeScrutinySummary(rec);
    assert.equal(summary.verifiedCriteria, 1);
    assert.equal(summary.pendingCriteria, 4);
    assert.equal(summary.verifiedDocuments, 1);
    assert.equal(summary.remarksCount, 2);
    assert.equal(summary.declarationAccepted, true);
  });

  it("enforces state transition workflow, mandatory non-whitespace rejection reason, read-only final states, and capacity preservation", () => {
    const { courses, records } = buildAllScrutinyRecords();
    const initial = records[0]; // DEMO-SMKC-2026-000001 SUBMITTED

    assert.equal(isScrutinyTransitionAllowed("SUBMITTED", "START_SCRUTINY"), true);
    assert.equal(isScrutinyTransitionAllowed("SUBMITTED", "ACCEPT"), false);
    assert.equal(isScrutinyTransitionAllowed("SUBMITTED", "REJECT"), false);
    assert.equal(isScrutinyTransitionAllowed("ACCEPTED", "REJECT"), false);
    assert.equal(isScrutinyTransitionAllowed("REJECTED", "ACCEPT"), false);

    // Reject empty or whitespace-only reasons
    assert.equal(validateRejectionReason("").isValid, false);
    assert.equal(validateRejectionReason("   \n\t ").isValid, false);
    assert.equal(validateRejectionReason("Document illegible").isValid, true);

    // Step 1: Start Scrutiny (SUBMITTED -> UNDER_REVIEW)
    const underReview = applyStartScrutinyDecision(initial);
    assert.equal(underReview.tracking.status, "UNDER_REVIEW");
    assert.equal(underReview.decisionHistory.length, 2);

    // Whitespace rejection attempt inside UNDER_REVIEW leaves status unchanged
    const blockedReject = applyRejectApplicationDecision(underReview, "   ");
    assert.equal(blockedReject.tracking.status, "UNDER_REVIEW");

    // Step 2: Accept path + prevention of duplicate/reopened decisions & read-only enforcement
    const accepted = applyAcceptApplicationDecision(underReview);
    assert.equal(accepted.tracking.status, "ACCEPTED");
    assert.equal(accepted.decisionHistory.length, 3);
    assert.equal(
      applyRejectApplicationDecision(accepted, "Try override").tracking.status,
      "ACCEPTED"
    );
    assert.equal(
      updateCriterionVerification(accepted, "SMKC-SKILL-01-CR-1", "DISCREPANCY", "Should ignore")
        .eligibilityItems[0].verificationStatus,
      accepted.eligibilityItems[0].verificationStatus
    );

    // Valid Reject path on UNDER_REVIEW record preserves received count & capacity
    const secondRec = records[1]; // UNDER_REVIEW
    const rejected = applyRejectApplicationDecision(
      secondRec,
      "Missing valid local bill preview."
    );
    assert.equal(rejected.tracking.status, "REJECTED");
    assert.equal(
      rejected.tracking.rejectionReasonEn,
      "Missing valid local bill preview."
    );

    const updatedTrackingList = [
      accepted.tracking,
      rejected.tracking,
      records[2].tracking,
      records[3].tracking,
    ];
    const metrics = computeProgrammeDashboardMetrics(
      CONFIGURED_PROGRAMMES,
      courses,
      updatedTrackingList,
      DEFAULT_PROGRAMME_CODE
    );
    assert.equal(metrics.totalSyntheticApplications, 4);
    assert.equal(metrics.totalListedCapacity, 1170);
    assert.equal(metrics.submittedCount, 0);
    assert.equal(metrics.underReviewCount, 0);
    assert.equal(metrics.acceptedCount, 2);
    assert.equal(metrics.rejectedCount, 2);
    assert.equal(metrics.pendingScrutinyCount, 0);

    const breakdown = computeCourseApplicationBreakdown(
      courses,
      updatedTrackingList,
      DEFAULT_PROGRAMME_CODE
    );
    const tailoringRow = breakdown.find((r) => r.slug === "tailoring");
    assert.equal(tailoringRow?.receivedCount, 1);
    assert.equal(tailoringRow?.rejectedCount, 1);
    assert.equal(tailoringRow?.registrationStatus, "NOT_YET_OPEN");
  });

  it("validates safe back destinations, blocks open redirects/PII query strings, and preserves locale", () => {
    assert.equal(isSafeInternalRoutePath("/admin/applications?status=SUBMITTED"), true);
    assert.equal(isSafeInternalRoutePath("https://evil.example/steal"), false);
    assert.equal(isSafeInternalRoutePath("//evil.example/steal"), false);
    assert.equal(isSafeInternalRoutePath("javascript:alert(1)"), false);
    assert.equal(
      isSafeInternalRoutePath("/admin/applications?rejectionReason=leak"),
      false
    );
    assert.equal(
      isSafeInternalRoutePath("/admin/applications?aadhaar=1234"),
      false
    );

    assert.equal(
      resolveSafeBackDestination(
        "https://external.invalid",
        "/admin/applications",
        "mr"
      ),
      "/admin/applications?lang=mr"
    );
    assert.equal(
      resolveSafeBackDestination(
        "/admin/applications?status=UNDER_REVIEW",
        "/admin/dashboard",
        "en"
      ),
      "/admin/applications?status=UNDER_REVIEW&lang=en"
    );
    assert.equal(
      resolveSafeBackDestination(
        "/admin/applications/DEMO-SMKC-2026-000001",
        "/admin/applications",
        "en",
        "/admin/applications/DEMO-SMKC-2026-000001"
      ),
      "/admin/applications?lang=en"
    );
  });

  it("maintains GoToTop threshold & layout placement, symmetric translations, and server-side scrutiny route guards", () => {
    const publicLayout = fs.readFileSync(
      path.join(ROOT_DIR, "src/app/(public)/layout.tsx"),
      "utf8"
    );
    const adminShell = fs.readFileSync(
      path.join(ROOT_DIR, "src/components/admin/AdminWorkspaceShell.tsx"),
      "utf8"
    );
    const rootLayout = fs.readFileSync(
      path.join(ROOT_DIR, "src/app/layout.tsx"),
      "utf8"
    );
    const goToTopSrc = fs.readFileSync(
      path.join(ROOT_DIR, "src/components/common/GoToTop.tsx"),
      "utf8"
    );

    assert.ok(publicLayout.includes("<GoToTop"));
    assert.ok(adminShell.includes("<GoToTop"));
    assert.equal(rootLayout.includes("GoToTop"), false);
    assert.ok(goToTopSrc.includes("prefers-reduced-motion"));
    assert.ok(goToTopSrc.includes("DEFAULT_GO_TO_TOP_THRESHOLD = 320"));

    assert.ok(EN_JSON.navigationAids.goToTopLabel === "Go to Top");
    assert.ok(MR_JSON.navigationAids.goToTopLabel === "वर जा");

    const scrutinyRoutes = [
      "src/app/(admin)/admin/(workspace)/applications/[reference]/page.tsx",
      "src/app/(admin)/admin/(workspace)/applications/[reference]/not-found.tsx",
    ];
    for (const relPath of scrutinyRoutes) {
      const src = fs.readFileSync(path.join(ROOT_DIR, relPath), "utf8");
      assert.ok(src.includes("isDevelopmentFormPreviewEnabled"));
      assert.ok(src.includes('dynamic = "force-dynamic"'));
    }

    assert.equal(
      isDevelopmentFormPreviewEnabled({ nodeEnv: "production" }),
      false
    );
  });
});
