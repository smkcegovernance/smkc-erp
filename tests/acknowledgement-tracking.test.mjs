import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  APPLICATION_REFERENCE_CONFIG,
  APPLICATION_STATUS_CODES,
  APPLICATION_STATUS_MASTER,
  MANDATORY_REJECTION_REASON_POLICY,
  formatDemoReferenceNumber,
  formatProposedProductionExample,
  getApplicationStatusConfig,
  isValidDemoReferenceSyntax,
  normalizeApplicationReferenceInput,
} from "../src/config/application-status.config.ts";
import {
  SYNTHETIC_TRACKING_RECORDS,
  buildSyntheticAcknowledgementViewModel,
  findSyntheticTrackingRecord,
} from "../src/mocks/application-fixtures.ts";
import { isDevelopmentFormPreviewEnabled } from "../src/lib/env/preview-guard.ts";

const CATALOG_JSON = JSON.parse(
  fs.readFileSync(
    path.join(process.cwd(), "src/config/courses.generated.json"),
    "utf8"
  )
);

describe("Phase 1.5 Application Acknowledgement & Tracking Architecture", () => {
  it("defines strictly the four approved application statuses with exact Marathi labels", () => {
    assert.deepEqual(APPLICATION_STATUS_CODES, [
      "SUBMITTED",
      "UNDER_REVIEW",
      "ACCEPTED",
      "REJECTED",
    ]);

    assert.equal(getApplicationStatusConfig("SUBMITTED").labelMr, "अर्ज प्राप्त");
    assert.equal(
      getApplicationStatusConfig("UNDER_REVIEW").labelMr,
      "अर्जाची पडताळणी सुरू"
    );
    assert.equal(getApplicationStatusConfig("ACCEPTED").labelMr, "अर्ज मंजूर");
    assert.equal(getApplicationStatusConfig("REJECTED").labelMr, "अर्ज नामंजूर");

    for (const code of APPLICATION_STATUS_CODES) {
      const cfg = APPLICATION_STATUS_MASTER[code];
      assert.ok(cfg.labelEn.length > 0);
      assert.ok(cfg.descriptionMr.length > 0);
      assert.ok(cfg.descriptionEn.length > 0);
      assert.ok(cfg.iconSymbol.length > 0);
    }

    assert.equal(
      MANDATORY_REJECTION_REASON_POLICY.requiresNonEmptyReasonOnReject,
      true
    );
    assert.equal(
      MANDATORY_REJECTION_REASON_POLICY.doesRejectedReopenCapacity,
      false
    );
  });

  it("formats configurable production and DEMO reference patterns properly", () => {
    assert.equal(
      APPLICATION_REFERENCE_CONFIG.proposedPattern,
      "SMKC-{PROGRAMME_CODE}-{YEAR}-{SEQUENCE}"
    );
    assert.equal(
      APPLICATION_REFERENCE_CONFIG.approvalStatus,
      "pending_departmental_decision"
    );
    assert.equal(
      formatProposedProductionExample("SKILL", 2026, 1),
      "SMKC-SKILL-2026-000001"
    );
    assert.equal(formatDemoReferenceNumber(2026, 1), "DEMO-SMKC-2026-000001");
    assert.equal(isValidDemoReferenceSyntax("  demo-smkc-2026-000004 "), true);
    assert.equal(isValidDemoReferenceSyntax("SMKC-SKILL-2026-000001"), false);
    assert.equal(
      normalizeApplicationReferenceInput(" demo-smkc-2026-000002 "),
      "DEMO-SMKC-2026-000002"
    );
  });

  it("builds non-PII synthetic acknowledgement view models with explicit demonstration notices", () => {
    const driving = CATALOG_JSON.courses.find((c) => c.slug === "driving");
    assert.ok(driving);

    const drivingReceipt = buildSyntheticAcknowledgementViewModel({
      courseCode: driving.courseCode,
      slug: driving.slug,
      courseName: driving.courseName,
      srNo: driving.srNo,
      durationMr: "३० दिवस",
      durationEn: driving.durationOriginal,
    });

    assert.equal(drivingReceipt.isDemonstration, true);
    assert.equal(
      drivingReceipt.watermarkEn,
      "DEMONSTRATION — NOT A VALID MUNICIPAL RECEIPT"
    );
    assert.ok(
      drivingReceipt.watermarkMr.includes("अधिकृत महानगरपालिका पोचपावती नाही")
    );
    assert.equal(drivingReceipt.sampleApplicationNumber, "DEMO-SMKC-2026-010018");
    assert.equal(drivingReceipt.linkedTrackingRef, undefined);
    assert.equal(drivingReceipt.courseSlug, "driving");
    assert.equal(drivingReceipt.courseCode, "SMKC-SKILL-18");
    assert.equal(drivingReceipt.status, "SUBMITTED");

    const tallyBasic = CATALOG_JSON.courses.find((c) => c.slug === "tally-basic");
    assert.ok(tallyBasic);

    const tallyReceipt = buildSyntheticAcknowledgementViewModel({
      courseCode: tallyBasic.courseCode,
      slug: tallyBasic.slug,
      courseName: tallyBasic.courseName,
      srNo: tallyBasic.srNo,
      durationMr: "६० दिवस",
      durationEn: tallyBasic.durationOriginal,
    });
    assert.equal(tallyReceipt.sampleApplicationNumber, "DEMO-SMKC-2026-000001");
    assert.equal(tallyReceipt.linkedTrackingRef, "DEMO-SMKC-2026-000001");

    const serialized = JSON.stringify({ drivingReceipt, tallyReceipt });
    assert.equal(/aadhaarNumber|bankAccount|mobileNumber/i.test(serialized), false);
  });

  it("provides synthetic tracking fixtures covering all 4 statuses with valid course slugs and clean lookup", () => {
    const validSlugs = new Set(CATALOG_JSON.courses.map((c) => c.slug));
    const seenStatuses = new Set();

    assert.equal(SYNTHETIC_TRACKING_RECORDS.length, 4);

    for (const record of SYNTHETIC_TRACKING_RECORDS) {
      assert.equal(record.isSynthetic, true);
      assert.equal(validSlugs.has(record.courseSlug), true);
      assert.match(record.applicationNumber, /^DEMO-SMKC-2026-\d{6}$/);
      seenStatuses.add(record.status);

      // Chronological milestones: received -> verification -> decision
      assert.deepEqual(
        record.history.map((m) => m.stageKey),
        ["received", "verification", "decision"]
      );

      if (record.status === "REJECTED") {
        assert.ok(record.decisionDateEn && record.decisionDateMr);
        assert.ok(record.rejectionReasonEn && record.rejectionReasonMr);
      } else {
        assert.equal(record.rejectionReasonEn, undefined);
        assert.equal(record.rejectionReasonMr, undefined);
      }
    }

    assert.deepEqual(seenStatuses, new Set(APPLICATION_STATUS_CODES));

    // Case-insensitive valid lookup & missing reference handling
    const matched = findSyntheticTrackingRecord(" demo-smkc-2026-000002 ");
    assert.equal(matched?.status, "UNDER_REVIEW");
    assert.equal(matched?.courseSlug, "tailoring");

    const rejected = findSyntheticTrackingRecord("DEMO-SMKC-2026-000004");
    assert.equal(rejected?.status, "REJECTED");
    assert.equal(rejected?.history[2]?.state, "rejected");

    assert.equal(findSyntheticTrackingRecord("SMKC-SKILL-2026-000001"), undefined);
    assert.equal(findSyntheticTrackingRecord("INVALID-REF"), undefined);
  });

  it("enforces server preview restrictions across development and production modes", () => {
    assert.equal(
      isDevelopmentFormPreviewEnabled({ nodeEnv: "development" }),
      true
    );
    assert.equal(
      isDevelopmentFormPreviewEnabled({ nodeEnv: "production" }),
      false
    );
    assert.equal(
      isDevelopmentFormPreviewEnabled({
        nodeEnv: "development",
        disableFlag: "true",
      }),
      false
    );
  });
});
