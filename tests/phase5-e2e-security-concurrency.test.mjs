import assert from "node:assert/strict";
import test from "node:test";
import { hashPasswordArgon2id } from "../services/smkc-api-server/src/lib/security.ts";
import { InMemoryApiRepositories } from "../services/smkc-api-server/src/repositories/memory/in-memory-repositories.ts";
import { SmkcApiServices } from "../services/smkc-api-server/src/services/api-services.ts";

async function createSeededTestEnv(options = {}) {
  const repos = new InMemoryApiRepositories({
    registrationOpen: true,
    ...options,
  });
  const officerPass = "SmkcPhase5#2026";
  const passwordHash = await hashPasswordArgon2id(officerPass);
  await repos.seedAdminUser({
    userId: 901,
    username: "phase5.admin",
    displayNameMr: "चाचणी अधिकारी",
    displayNameEn: "Phase 5 Admin",
    accountStatus: "ACTIVE",
    departmentCode: "WCD",
    passwordHash,
    permissionVersion: 1,
    isSynthetic: true,
    roles: ["DEPARTMENT_ADMIN"],
    effectivePermissions: [
      "dashboard:view",
      "applications:view",
      "applications:view_applicant_details",
      "applications:view_documents",
      "scrutiny:start",
      "scrutiny:verify_eligibility",
      "scrutiny:verify_documents",
      "applications:accept",
      "applications:reject",
      "reports:view",
    ],
    allowedProgrammeCodes: ["SMKC-WCD-SKILL-2026"],
  });
  await repos.seedAdminUser({
    userId: 902,
    username: "phase5.scrutiny",
    displayNameMr: "छाननी अधिकारी",
    displayNameEn: "Phase 5 Scrutiny Officer",
    accountStatus: "ACTIVE",
    departmentCode: "WCD",
    passwordHash,
    permissionVersion: 1,
    isSynthetic: true,
    roles: ["SCRUTINY_OFFICER"],
    effectivePermissions: [
      "dashboard:view",
      "applications:view",
      "scrutiny:start",
      "scrutiny:verify_eligibility",
      "scrutiny:verify_documents",
    ],
    allowedProgrammeCodes: ["SMKC-WCD-SKILL-2026"],
  });
  const services = new SmkcApiServices({ repos, allowSyntheticAuth: true });
  return { repos, services, officerPass };
}

function buildPayload(courseDetail, idempotencyKey, fullName = "Kum. UAT Citizen") {
  return {
    idempotencyKey,
    programmeCode: "SMKC-WCD-SKILL-2026",
    courseSlug: "tally-basic",
    applicant: {
      fullName,
      genderCode: "female",
      dateOfBirthIso: "1998-05-15",
      mobileNumber: "9876543210",
      emailAddress: "uat@example.test",
      highestEducationCode: "graduate",
      addressLine: "101 Station Road, Sangli",
      claimedCityCode: "sangli",
      pinCode: "416416",
      residenceProofType: "ration_card",
    },
    eligibilityResponses: courseDetail.criteria.map((cr) => ({
      criterionId: cr.criterionId,
      answerCode: "yes",
    })),
    documents: courseDetail.documentRequirements.map((dr) => ({
      docRequirementId: dr.docRequirementId,
      originalFileName: `${dr.docRequirementId}.pdf`,
      contentType: "application/pdf",
      fileSizeBytes: 102400,
      sha256Digest: "a".repeat(64),
      isApplicable: true,
    })),
    declarationAccepted: true,
  };
}

test("Phase 5 Concurrency: Final slot race (3 simultaneous requests for 1 slot)", async () => {
  const { services } = await createSeededTestEnv({
    testLimitBySlug: { "tally-basic": 1 },
  });
  const detail = await services.getCourseDetailBySlug("tally-basic");

  const results = await Promise.allSettled([
    services.submitApplication(buildPayload(detail, "phase5-race-001", "Applicant 1"), "uat", "c1"),
    services.submitApplication(buildPayload(detail, "phase5-race-002", "Applicant 2"), "uat", "c2"),
    services.submitApplication(buildPayload(detail, "phase5-race-003", "Applicant 3"), "uat", "c3"),
  ]);

  const fulfilled = results.filter((r) => r.status === "fulfilled");
  const rejected = results.filter((r) => r.status === "rejected");
  assert.equal(fulfilled.length, 1);
  assert.equal(rejected.length, 2);
  for (const r of rejected) {
    assert.equal(r.reason.code, "CAPACITY_EXHAUSTED");
  }
});

test("Phase 5 Concurrency: Simultaneous identical idempotency key returns single application, conflicting key rejects", async () => {
  const { services } = await createSeededTestEnv();
  const detail = await services.getCourseDetailBySlug("tally-basic");

  const [r1, r2, r3] = await Promise.all([
    services.submitApplication(buildPayload(detail, "idem-same-1", "Same Citizen"), "uat", "c1"),
    services.submitApplication(buildPayload(detail, "idem-same-1", "Same Citizen"), "uat", "c2"),
    services.submitApplication(buildPayload(detail, "idem-same-1", "Same Citizen"), "uat", "c3"),
  ]);

  assert.equal(r1.acknowledgement.applicationNumber, r2.acknowledgement.applicationNumber);
  assert.equal(r2.acknowledgement.applicationNumber, r3.acknowledgement.applicationNumber);

  await assert.rejects(
    () => services.submitApplication(buildPayload(detail, "idem-same-1", "Different Citizen"), "uat", "c4"),
    (err) => err.code === "DUPLICATE_IDEMPOTENCY_CONFLICT"
  );
});

test("Phase 5 Concurrency: Simultaneous accept and reject on same application allows strictly one decision", async () => {
  const { services, officerPass } = await createSeededTestEnv();
  const detail = await services.getCourseDetailBySlug("tally-basic");
  const sub = await services.submitApplication(buildPayload(detail, "dec-race-1"), "uat", "c1");
  const appNo = sub.acknowledgement.applicationNumber;

  const login = await services.login("phase5.admin", officerPass, "localhost");
  const auth = await services.resolveSession(login.rawToken);
  await services.startScrutiny(auth, appNo, "c2");

  const results = await Promise.allSettled([
    services.acceptApplication(auth, appNo, "c3"),
    services.rejectApplication(auth, appNo, "Incomplete residence proof", "c4"),
  ]);

  const fulfilled = results.filter((r) => r.status === "fulfilled");
  const rejected = results.filter((r) => r.status === "rejected");
  assert.equal(fulfilled.length, 1);
  assert.equal(rejected.length, 1);
  assert.equal(rejected[0].reason.code, "INVALID_STATUS_TRANSITION");
});

test("Phase 5 Security & Business Rules: RBAC, SQLi-style input, OTP attempt limit, and capacity preservation", async () => {
  const { services, officerPass } = await createSeededTestEnv();
  const detail = await services.getCourseDetailBySlug("tally-basic");

  // Failed validation does not consume capacity
  const badPayload = buildPayload(detail, "phase5-bad-001");
  badPayload.applicant.mobileNumber = "123";
  await assert.rejects(() => services.submitApplication(badPayload, "uat", "c1"));

  const sub = await services.submitApplication(buildPayload(detail, "phase5-good-001"), "uat", "c2");
  const appNo = sub.acknowledgement.applicationNumber;

  // SQLi-style reference in tracking/acknowledgement fails safely
  await assert.rejects(
    () => services.getAcknowledgement("' OR 1=1 --"),
    (err) => err.code === "INVALID_APPLICATION_REFERENCE"
  );

  // Tracking OTP attempt limit (3 wrong attempts)
  const chal = await services.issueTrackingChallenge(appNo);
  for (let i = 0; i < 3; i += 1) {
    await assert.rejects(() =>
      services.trackApplication({
        applicationNumber: appNo,
        challengeId: chal.challengeId,
        otpCode: "000000",
      })
    );
  }
  await assert.rejects(
    () =>
      services.trackApplication({
        applicationNumber: appNo,
        challengeId: chal.challengeId,
        otpCode: chal.syntheticTestOtp,
      }),
    (err) => err.code === "FORBIDDEN_OPERATION"
  );

  // RBAC: scrutiny officer cannot accept
  const scrLogin = await services.login("phase5.scrutiny", officerPass, "localhost");
  const scrAuth = await services.resolveSession(scrLogin.rawToken);
  await services.startScrutiny(scrAuth, appNo, "c3");
  await assert.rejects(
    () => services.acceptApplication(scrAuth, appNo, "c4"),
    (err) => err.code === "FORBIDDEN_OPERATION"
  );

  // Admin rejects with mandatory reason; rejected app remains counted
  const admLogin = await services.login("phase5.admin", officerPass, "localhost");
  const admAuth = await services.resolveSession(admLogin.rawToken);
  await assert.rejects(
    () => services.rejectApplication(admAuth, appNo, "   ", "c5"),
    (err) => err.code === "MISSING_REJECTION_REASON"
  );
  await services.rejectApplication(admAuth, appNo, "Document mismatch", "c6");
  const report = await services.getDashboardReport(admAuth, "SMKC-WCD-SKILL-2026");
  assert.equal(report.rejectedCount, 1);
  assert.equal(report.totalReceivedCount, 1);

  // Session revocation on logout
  await services.logout(admLogin.rawToken);
  await assert.rejects(
    () => services.resolveSession(admLogin.rawToken),
    (err) => err.code === "UNAUTHORIZED_OPERATION"
  );
});
