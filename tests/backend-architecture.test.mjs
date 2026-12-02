import "./helpers/register-backend-loader.mjs";
import assert from "node:assert/strict";
import { describe, it } from "node:test";

const {
  PRODUCTION_DEFAULT_POLICY,
  createBackendContainer,
  createSyntheticTestOfficerActor,
  createSyntheticTestPolicy,
} = await import("../src/modules/backend-container.ts");
const { createInMemoryBackendRepositories } = await import(
  "../src/repositories/in-memory/in-memory-store.ts"
);
const { BackendError } = await import("../src/lib/backend/errors.ts");

function buildValidSubmissionPayload(course, overrides = {}) {
  const questionCriteria = course.allCriteria.filter((c) => c.entryType !== "note");
  const eligibilityResponses = questionCriteria.map((c) => ({
    criterionId: `${course.courseCode}-crit-${c.order}`,
    answer: "yes",
    ...(c.order === 1 ? { selectedEducationValue: "10th_ssc" } : {}),
  }));

  const documents = course.documentRequirements.map((d) => ({
    documentRequirementId: d.id,
    originalFileName: `${d.id}-sample.pdf`,
    contentType: "application/pdf",
    fileSizeBytes: 102400,
    isApplicable: d.status !== "conditional",
  }));

  return {
    idempotencyKey: overrides.idempotencyKey ?? `idem-${Math.random().toString(36).slice(2)}`,
    programmeCode: overrides.programmeCode ?? course.programmeCode,
    courseSlug: overrides.courseSlug ?? course.slug,
    applicant: {
      fullName: "Kum. Sample Citizen Applicant",
      gender: "female",
      dateOfBirthIso: "1998-05-14",
      mobile: "9000000001",
      email: "demo.applicant@example.invalid",
      highestEducation: "10th_ssc",
      addressLine: "Sample Civic Ward Lane, Sangli",
      claimedCity: "sangli",
      pinCode: "416416",
      residenceProofType: "ration_card",
      ...(overrides.applicant ?? {}),
    },
    eligibilityResponses: overrides.eligibilityResponses ?? eligibilityResponses,
    documents: overrides.documents ?? documents,
    declarationAccepted:
      overrides.declarationAccepted !== undefined
        ? overrides.declarationAccepted
        : true,
  };
}

describe("Phase 2 Backend Architecture & Business Logic", () => {
  it("resolves programmes, courses, integrity totals, and rejects mismatches", async () => {
    const repos = createInMemoryBackendRepositories();
    const container = createBackendContainer(repos, PRODUCTION_DEFAULT_POLICY);

    const programmeSummary = await container.programmes.getProgrammeSummary(
      "SMKC-WCD-SKILL-2026"
    );
    assert.equal(programmeSummary.courseCount, 19);
    assert.equal(programmeSummary.totalListedSeatCapacity, 1170);
    assert.equal(programmeSummary.registrationStatus, "NOT_YET_OPEN");

    const allCourses = await container.courses.listCoursesByProgramme(
      "SMKC-WCD-SKILL-2026"
    );
    assert.equal(allCourses.length, 19);
    const totalCriteriaAndNotes = allCourses.reduce(
      (sum, c) => sum + c.allCriteria.length,
      0
    );
    assert.equal(totalCriteriaAndNotes, 96);

    const tally = await container.courses.resolveCourse("tally-basic");
    assert.equal(tally.seatCapacity, 60);

    await assert.rejects(
      () => container.programmes.resolveProgramme("UNKNOWN-PROG"),
      (err) => err instanceof BackendError && err.code === "UNKNOWN_PROGRAMME"
    );

    await assert.rejects(
      () => container.courses.resolveCourse("non-existent-course"),
      (err) => err instanceof BackendError && err.code === "UNKNOWN_COURSE"
    );

    await assert.rejects(
      () =>
        container.courses.validateProgrammeCourseAssociation(
          "UNKNOWN-PROG",
          "tally-basic"
        ),
      (err) => err instanceof BackendError && err.code === "UNKNOWN_PROGRAMME"
    );
  });

  it("enforces fail-closed production default policy for unapproved operations", async () => {
    const repos = createInMemoryBackendRepositories();
    const container = createBackendContainer(repos, PRODUCTION_DEFAULT_POLICY);
    const tally = await container.courses.resolveCourse("tally-basic");
    const payload = buildValidSubmissionPayload(tally, {
      idempotencyKey: "prod-blocked-key-0001",
    });

    await assert.rejects(
      () => container.applicationProcessing.submitApplication(payload),
      (err) =>
        err instanceof BackendError && err.code === "REGISTRATION_UNAVAILABLE"
    );

    await assert.rejects(
      () =>
        container.tracking.trackApplication("DEMO-SMKC-2026-000001", {
          verifiedBy: "UNVERIFIED",
          isSyntheticTestContext: false,
        }),
      (err) =>
        err instanceof BackendError && err.code === "UNAUTHORIZED_OPERATION"
    );

    const officer = createSyntheticTestOfficerActor();
    await assert.rejects(
      () => container.decisions.acceptApplication("DEMO-SMKC-2026-000001", officer),
      (err) =>
        err instanceof BackendError && err.code === "UNAUTHORIZED_OPERATION"
    );
  });

  it("validates server-side payloads, rejects invalid dates/unknown keys, and preserves अपेक्षित criteria", async () => {
    const repos = createInMemoryBackendRepositories();
    const policy = createSyntheticTestPolicy();
    const container = createBackendContainer(repos, policy);
    const allCourses = await container.courses.listCoursesByProgramme(
      "SMKC-WCD-SKILL-2026"
    );
    const tailoring = allCourses.find((c) =>
      c.allCriteria.some(
        (crit) => crit.requirementClassification === "expected_apekshit"
      )
    );
    assert.ok(tailoring);

    // Reject spoofed client fields like status
    const spoofed = {
      ...buildValidSubmissionPayload(tailoring, { idempotencyKey: "spoof-key-0001" }),
      status: "ACCEPTED",
    };
    await assert.rejects(
      () => container.applicationProcessing.submitApplication(spoofed),
      (err) => err instanceof BackendError && err.code === "INVALID_REQUEST"
    );

    // Reject Feb 30 and future DOB
    const invalidDate = buildValidSubmissionPayload(tailoring, {
      idempotencyKey: "bad-dob-key-0001",
      applicant: { dateOfBirthIso: "2000-02-30" },
    });
    await assert.rejects(
      () => container.applicationProcessing.submitApplication(invalidDate),
      (err) =>
        err instanceof BackendError &&
        err.code === "VALIDATION_FAILED" &&
        err.fieldErrors?.["applicant.dateOfBirthIso"] === "invalid_date_format"
    );

    const futureDate = buildValidSubmissionPayload(tailoring, {
      idempotencyKey: "future-dob-key-0001",
      applicant: { dateOfBirthIso: "2099-01-01" },
    });
    await assert.rejects(
      () => container.applicationProcessing.submitApplication(futureDate),
      (err) =>
        err instanceof BackendError &&
        err.code === "VALIDATION_FAILED" &&
        err.fieldErrors?.["applicant.dateOfBirthIso"] === "future_date"
    );

    // Expected (अपेक्षित) criterion answered "no" must NOT auto-reject
    const expectedCriterion = tailoring.allCriteria.find(
      (c) => c.requirementClassification === "expected_apekshit"
    );
    assert.ok(expectedCriterion);
    const expectedCritId = `${tailoring.courseCode}-crit-${expectedCriterion.order}`;
    const validWithExpectedNo = buildValidSubmissionPayload(tailoring, {
      idempotencyKey: "expected-no-key-0001",
      eligibilityResponses: tailoring.allCriteria
        .filter((c) => c.entryType !== "note")
        .map((c) => {
          const cid = `${tailoring.courseCode}-crit-${c.order}`;
          return {
            criterionId: cid,
            answer: cid === expectedCritId ? "no" : "yes",
          };
        }),
    });

    const result = await container.applicationProcessing.submitApplication(
      validWithExpectedNo
    );
    assert.equal(result.acknowledgement.status, "SUBMITTED");
    assert.equal(result.acknowledgement.courseSlug, tailoring.slug);
    assert.match(result.acknowledgement.applicationNumber, /^DEMO-SMKC-\d{4}-000001$/);
  });

  it("rolls back failed transactions completely without consuming capacity or audit logs", async () => {
    let shouldFail = true;
    const repos = createInMemoryBackendRepositories({
      testLimitBySlug: { "tally-basic": 2 },
      onBeforeCommitOrStep(stepName) {
        if (shouldFail && stepName === "idempotency.save") {
          throw new Error("Simulated storage write interruption");
        }
      },
    });
    const policy = createSyntheticTestPolicy();
    const container = createBackendContainer(repos, policy);
    const tally = await container.courses.resolveCourse("tally-basic");

    const payload = buildValidSubmissionPayload(tally, {
      idempotencyKey: "rollback-retry-key-0001",
    });

    await assert.rejects(
      () => container.applicationProcessing.submitApplication(payload),
      /Simulated storage write interruption/
    );

    const capAfterFail = await container.courses.getCourseCapacity("tally-basic");
    assert.equal(capAfterFail.receivedCount, 0);
    assert.equal(capAfterFail.isPermanentlyClosed, false);
    assert.equal(repos.__inspectAuditEvents().length, 0);

    // Retry with same idempotencyKey after failure cleared should succeed
    shouldFail = false;
    const retryResult = await container.applicationProcessing.submitApplication(payload);
    assert.equal(retryResult.replayedFromIdempotency, false);
    const capAfterRetry = await container.courses.getCourseCapacity("tally-basic");
    assert.equal(capAfterRetry.receivedCount, 1);
  });

  it("enforces technical request idempotency and detects conflicting payload reuse", async () => {
    const repos = createInMemoryBackendRepositories({
      testLimitBySlug: { "tally-basic": 5 },
    });
    const policy = createSyntheticTestPolicy();
    const container = createBackendContainer(repos, policy);
    const tally = await container.courses.resolveCourse("tally-basic");

    const payload = buildValidSubmissionPayload(tally, {
      idempotencyKey: "idem-same-key-0001",
    });
    const first = await container.applicationProcessing.submitApplication(payload);
    const replay = await container.applicationProcessing.submitApplication(payload);

    assert.equal(first.replayedFromIdempotency, false);
    assert.equal(replay.replayedFromIdempotency, true);
    assert.equal(
      replay.acknowledgement.applicationNumber,
      first.acknowledgement.applicationNumber
    );

    const cap = await container.courses.getCourseCapacity("tally-basic");
    assert.equal(cap.receivedCount, 1);

    const conflictingPayload = buildValidSubmissionPayload(tally, {
      idempotencyKey: "idem-same-key-0001",
      applicant: { fullName: "Different Applicant Same Key" },
    });

    await assert.rejects(
      () => container.applicationProcessing.submitApplication(conflictingPayload),
      (err) =>
        err instanceof BackendError &&
        err.code === "DUPLICATE_IDEMPOTENCY_CONFLICT"
    );
  });

  it("enforces concurrency safety for final slot, permanent closure, independent capacities, and BR-03/BR-04", async () => {
    const repos = createInMemoryBackendRepositories({
      testLimitBySlug: { "tally-basic": 1, "beauty-parlour": 2 },
    });
    const policy = createSyntheticTestPolicy();
    const container = createBackendContainer(repos, policy);
    const tally = await container.courses.resolveCourse("tally-basic");
    const beauty = await container.courses.resolveCourse("beauty-parlour");

    const attempts = [1, 2, 3].map((i) =>
      container.applicationProcessing.submitApplication(
        buildValidSubmissionPayload(tally, {
          idempotencyKey: `concurrent-tally-${i}-0001`,
          applicant: { fullName: `Applicant ${i}` },
        })
      )
    );

    const settled = await Promise.allSettled(attempts);
    const fulfilled = settled.filter((s) => s.status === "fulfilled");
    const rejected = settled.filter((s) => s.status === "rejected");

    assert.equal(fulfilled.length, 1);
    assert.equal(rejected.length, 2);
    for (const r of rejected) {
      assert.ok(r.reason instanceof BackendError);
      assert.equal(r.reason.code, "CAPACITY_EXHAUSTED");
    }

    const tallyCap = await container.courses.getCourseCapacity("tally-basic");
    assert.equal(tallyCap.receivedCount, 1);
    assert.equal(tallyCap.isPermanentlyClosed, true);

    // Independent course capacity remains unaffected
    const beautyCap = await container.courses.getCourseCapacity("beauty-parlour");
    assert.equal(beautyCap.receivedCount, 0);
    assert.equal(beautyCap.isPermanentlyClosed, false);
    const beautySubmit = await container.applicationProcessing.submitApplication(
      buildValidSubmissionPayload(beauty, { idempotencyKey: "beauty-independent-0001" })
    );
    assert.equal(beautySubmit.acknowledgement.courseSlug, "beauty-parlour");

    // Scrutiny -> Reject tally application must NOT decrement receivedCount or reopen registration
    const tallyAppRef = fulfilled[0].value.acknowledgement.applicationNumber;
    const officer = createSyntheticTestOfficerActor();
    await container.scrutiny.startScrutiny(tallyAppRef, officer);

    await assert.rejects(
      () => container.decisions.rejectApplication(tallyAppRef, "   ", officer),
      (err) =>
        err instanceof BackendError && err.code === "MISSING_REJECTION_REASON"
    );

    const decision = await container.decisions.rejectApplication(
      tallyAppRef,
      "Document mismatch during verification.",
      officer
    );
    assert.equal(decision.decision, "REJECTED");
    assert.equal(decision.capacityPreservedReceivedCount, 1);

    const tallyCapAfterReject = await container.courses.getCourseCapacity("tally-basic");
    assert.equal(tallyCapAfterReject.receivedCount, 1);
    assert.equal(tallyCapAfterReject.rejectedCount, 1);
    assert.equal(tallyCapAfterReject.isPermanentlyClosed, true);

    // Finalized record cannot be re-decided or have verification modified
    await assert.rejects(
      () => container.decisions.acceptApplication(tallyAppRef, officer),
      (err) =>
        err instanceof BackendError && err.code === "INVALID_STATUS_TRANSITION"
    );

    const firstCriterion = tally.allCriteria.find((c) => c.entryType !== "note");
    assert.ok(firstCriterion);
    const firstCritId = `${tally.courseCode}-crit-${firstCriterion.order}`;
    await assert.rejects(
      () =>
        container.scrutiny.updateCriterionVerification(
          tallyAppRef,
          firstCritId,
          "VERIFIED",
          "Attempt after final decision",
          officer
        ),
      (err) =>
        err instanceof BackendError && err.code === "INVALID_STATUS_TRANSITION"
    );
  });

  it("maintains acknowledgement/tracking consistency, scrutiny rules, audit events, and reporting totals", async () => {
    const repos = createInMemoryBackendRepositories({
      testLimitBySlug: { "tally-basic": 5 },
    });
    const policy = createSyntheticTestPolicy();
    const container = createBackendContainer(repos, policy);
    const tally = await container.courses.resolveCourse("tally-basic");
    const officer = createSyntheticTestOfficerActor();

    const sub1 = await container.applicationProcessing.submitApplication(
      buildValidSubmissionPayload(tally, { idempotencyKey: "report-app-0001" })
    );
    const ref1 = sub1.acknowledgement.applicationNumber;

    const ack = await container.acknowledgement.getAcknowledgementByReference(ref1);
    assert.equal(ack.applicationNumber, ref1);
    assert.equal(ack.courseSlug, "tally-basic");
    assert.equal("mobile" in ack, false);

    // Tracking requires matching synthetic verification context
    await assert.rejects(
      () =>
        container.tracking.trackApplication(ref1, {
          verifiedBy: "UNVERIFIED",
          isSyntheticTestContext: false,
        }),
      (err) =>
        err instanceof BackendError && err.code === "UNAUTHORIZED_OPERATION"
    );

    const trackedBefore = await container.tracking.trackApplication(ref1, {
      verifiedBy: "SYNTHETIC_TEST_VERIFIED",
      verifiedReference: ref1,
      isSyntheticTestContext: true,
    });
    assert.equal(trackedBefore.status, "SUBMITTED");
    assert.equal(trackedBefore.courseSlug, "tally-basic");

    // Cannot accept before START_SCRUTINY
    await assert.rejects(
      () => container.decisions.acceptApplication(ref1, officer),
      (err) =>
        err instanceof BackendError && err.code === "INVALID_STATUS_TRANSITION"
    );

    await container.scrutiny.startScrutiny(ref1, officer);

    // NOT_APPLICABLE prohibited on required_aavashyak and proposed_mandatory
    const requiredCrit = tally.allCriteria.find(
      (c) => c.requirementClassification === "required_aavashyak"
    );
    assert.ok(requiredCrit);
    const requiredCritId = `${tally.courseCode}-crit-${requiredCrit.order}`;
    await assert.rejects(
      () =>
        container.scrutiny.updateCriterionVerification(
          ref1,
          requiredCritId,
          "NOT_APPLICABLE",
          "",
          officer
        ),
      (err) => err instanceof BackendError && err.code === "VALIDATION_FAILED"
    );

    await container.scrutiny.updateCriterionVerification(
      ref1,
      requiredCritId,
      "VERIFIED",
      "Verified against synthetic record.",
      officer
    );

    await container.decisions.acceptApplication(ref1, officer);

    const trackedAfter = await container.tracking.trackApplication(ref1, {
      verifiedBy: "SYNTHETIC_TEST_VERIFIED",
      verifiedReference: ref1,
      isSyntheticTestContext: true,
    });
    assert.equal(trackedAfter.status, "ACCEPTED");
    assert.equal(trackedAfter.rejectionReasonEn, null);

    const report = await container.reporting.getProgrammeReportingSummary(
      "SMKC-WCD-SKILL-2026"
    );
    assert.equal(report.totalCourses, 19);
    assert.equal(report.totalReceivedCount, 1);
    assert.equal(report.acceptedCount, 1);
    assert.equal(report.rejectedCount, 0);
    assert.equal(report.pendingScrutinyCount, 0);

    const auditEvents = await container.audit.listAllEvents();
    assert.ok(auditEvents.some((e) => e.actionType === "APPLICATION_CREATED"));
    assert.ok(auditEvents.some((e) => e.actionType === "SCRUTINY_STARTED"));
    assert.ok(auditEvents.some((e) => e.actionType === "ELIGIBILITY_VERIFIED"));
    assert.ok(auditEvents.some((e) => e.actionType === "APPLICATION_ACCEPTED"));
  });
});
