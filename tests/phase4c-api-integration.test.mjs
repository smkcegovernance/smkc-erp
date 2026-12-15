import "./helpers/register-backend-loader.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import test from "node:test";
import { hashPasswordArgon2id } from "../services/smkc-api-server/src/lib/security.ts";
import { InMemoryApiRepositories } from "../services/smkc-api-server/src/repositories/memory/in-memory-repositories.ts";
import { SmkcApiServices } from "../services/smkc-api-server/src/services/api-services.ts";

const { getPortalApiConfig, getPortalDataMode } = await import(
  "../src/lib/api/config.ts"
);
const { externalApiFetch } = await import("../src/lib/api/client.ts");
const { assertSameOrigin } = await import("../src/lib/api/origin.ts");
const { PortalApiError } = await import("../src/lib/api/errors.ts");

test("Phase 4C: Portal data mode defaults to mock and parses EXTERNAL_API_BASE_URL + timeout", () => {
  assert.equal(getPortalDataMode({}), "mock");
  assert.equal(getPortalDataMode({ SMKC_PORTAL_DATA_MODE: "mock" }), "mock");
  assert.equal(
    getPortalDataMode({ SMKC_PORTAL_DATA_MODE: "external-api" }),
    "external-api"
  );

  const emptyConfig = getPortalApiConfig({
    SMKC_PORTAL_DATA_MODE: "external-api",
    EXTERNAL_API_BASE_URL: "",
    EXTERNAL_API_TIMEOUT_MS: "100",
  });
  assert.equal(emptyConfig.mode, "external-api");
  assert.equal(emptyConfig.externalApiBaseUrl, "");
  assert.equal(emptyConfig.timeoutMs, 8000);

  const valid = getPortalApiConfig({
    SMKC_PORTAL_DATA_MODE: "external-api",
    EXTERNAL_API_BASE_URL: "http://127.0.0.1:4000/",
    EXTERNAL_API_TIMEOUT_MS: "5000",
    EXTERNAL_API_PORTAL_CLIENT_ID: "smkc-portal-1",
    EXTERNAL_API_PORTAL_CLIENT_SECRET: "secret-abc",
  });
  assert.equal(valid.mode, "external-api");
  assert.equal(valid.externalApiBaseUrl, "http://127.0.0.1:4000");
  assert.equal(valid.timeoutMs, 5000);
  assert.equal(valid.portalClientId, "smkc-portal-1");
  assert.equal(valid.portalClientSecret, "secret-abc");
});

test("Phase 4C: externalApiFetch sends X-EP-Client-ID and X-EP-Client-Secret headers to apismkc-1", async () => {
  let receivedHeaders = null;
  const server = http.createServer((req, res) => {
    receivedHeaders = req.headers;
    res.setHeader("content-type", "application/json");
    res.end(
      JSON.stringify({
        ok: true,
        data: { status: "available", apiVersion: "v1", databaseHealthy: true },
      })
    );
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  const prevId = process.env.EXTERNAL_API_PORTAL_CLIENT_ID;
  const prevSecret = process.env.EXTERNAL_API_PORTAL_CLIENT_SECRET;
  process.env.EXTERNAL_API_PORTAL_CLIENT_ID = "smkc-ep-portal";
  process.env.EXTERNAL_API_PORTAL_CLIENT_SECRET = "test-portal-secret";

  try {
    const result = await externalApiFetch("/api/v1/health", {
      baseUrlOverride: baseUrl,
      correlationId: "corr-apismkc-1",
    });
    assert.equal(result.data.apiVersion, "v1");
    assert.equal(receivedHeaders["x-ep-client-id"], "smkc-ep-portal");
    assert.equal(receivedHeaders["x-ep-client-secret"], "test-portal-secret");
    assert.equal(receivedHeaders["x-correlation-id"], "corr-apismkc-1");
  } finally {
    if (prevId === undefined) delete process.env.EXTERNAL_API_PORTAL_CLIENT_ID;
    else process.env.EXTERNAL_API_PORTAL_CLIENT_ID = prevId;
    if (prevSecret === undefined) delete process.env.EXTERNAL_API_PORTAL_CLIENT_SECRET;
    else process.env.EXTERNAL_API_PORTAL_CLIENT_SECRET = prevSecret;
    await new Promise((resolve) => server.close(resolve));
  }
});

test("Phase 4C: assertSameOrigin honors Vercel x-forwarded-host and blocks mismatched origins", () => {
  const vercelReq = new Request("https://internal.vercel.local/api/bff/auth/login", {
    method: "POST",
    headers: {
      origin: "https://smkc-eparticipation.vercel.app",
      "x-forwarded-host": "smkc-eparticipation.vercel.app",
      host: "internal.vercel.local",
    },
  });
  assert.doesNotThrow(() => assertSameOrigin(vercelReq, "corr-vercel-ok"));

  const crossOriginReq = new Request("https://smkc-eparticipation.vercel.app/api/bff/auth/login", {
    method: "POST",
    headers: {
      origin: "https://evil.example.com",
      "x-forwarded-host": "smkc-eparticipation.vercel.app",
    },
  });
  assert.throws(() => assertSameOrigin(crossOriginReq, "corr-vercel-bad"), {
    code: "FORBIDDEN_OPERATION",
  });
});

test("Phase 4C: PortalApiError maps bilingual error codes and preserves correlationId", () => {
  const mapped = new PortalApiError({
    code: "CAPACITY_EXHAUSTED",
    correlationId: "corr-4c-123",
  });

  assert.equal(mapped.code, "CAPACITY_EXHAUSTED");
  assert.equal(mapped.httpStatus, 409);
  assert.equal(mapped.correlationId, "corr-4c-123");
  assert.match(mapped.messageMr, /अर्ज मर्यादा/);
  assert.match(mapped.messageEn, /limit/i);
});

test("Phase 4C: Next.js portal package.json remains strictly free of oracledb", () => {
  const rootPkg = JSON.parse(
    fs.readFileSync(path.resolve("package.json"), "utf8")
  );
  assert.equal(rootPkg.dependencies?.oracledb, undefined);
  assert.equal(rootPkg.devDependencies?.oracledb, undefined);
});

test("Phase 4C: Full E2E service lifecycle (public -> submit -> track -> admin scrutiny -> accept -> reports -> logout)", async () => {
  const repos = new InMemoryApiRepositories({ registrationOpen: true });
  const testPass = "SmkcQaPass#2026";
  const passwordHash = await hashPasswordArgon2id(testPass);
  await repos.seedAdminUser({
    userId: 901,
    username: "qa.officer",
    displayNameMr: "चाचणी अधिकारी",
    displayNameEn: "QA Officer",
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

  const services = new SmkcApiServices({ repos, allowSyntheticAuth: true });

  // 1. Course availability + detail
  const avail = await services.getCourseAvailability("tally-basic");
  assert.equal(avail.isOpen, true);
  const courseDetail = await services.getCourseDetailBySlug("tally-basic");

  // 2. Submit application + idempotency replay
  const idemKey = "idem-phase4c-e2e-001";
  const submitPayload = {
    idempotencyKey: idemKey,
    programmeCode: "SMKC-WCD-SKILL-2026",
    courseSlug: "tally-basic",
    applicant: {
      fullName: "Kum. Test Citizen",
      genderCode: "female",
      dateOfBirthIso: "1998-05-15",
      mobileNumber: "9876543210",
      emailAddress: "citizen@example.test",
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

  const sub1 = await services.submitApplication(
    submitPayload,
    "nextjs-bff",
    "corr-sub-1"
  );
  const sub2 = await services.submitApplication(
    submitPayload,
    "nextjs-bff",
    "corr-sub-2"
  );
  const appNo = sub1.acknowledgement.applicationNumber;
  assert.equal(appNo, sub2.acknowledgement.applicationNumber);

  // 3. Acknowledgement
  const ack = await services.getAcknowledgement(appNo);
  assert.equal(ack.applicationNumber, appNo);

  // 4. Tracking challenge + OTP verification
  const chal = await services.issueTrackingChallenge(appNo);
  const tracked = await services.trackApplication({
    applicationNumber: appNo,
    challengeId: chal.challengeId,
    otpCode: chal.syntheticTestOtp,
  });
  assert.equal(tracked.status, "SUBMITTED");

  // 5. Admin login -> scrutiny -> accept -> reports -> logout
  const login = await services.login("qa.officer", testPass, "localhost");
  const auth = await services.resolveSession(login.rawToken);

  await services.startScrutiny(auth, appNo, "corr-scr-1");
  await assert.rejects(() =>
    services.rejectApplication(auth, appNo, "   ", "corr-rej-1")
  );
  const accepted = await services.acceptApplication(
    auth,
    appNo,
    "corr-acc-1"
  );
  assert.equal(accepted.decisionCode, "ACCEPTED");

  const report = await services.getDashboardReport(auth, "SMKC-WCD-SKILL-2026");
  assert.ok(report.acceptedCount >= 1);

  await services.logout(login.rawToken);
  await assert.rejects(() => services.resolveSession(login.rawToken));
});
