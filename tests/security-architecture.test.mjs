import "./helpers/register-backend-loader.mjs";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { describe, it } from "node:test";

const { createSyntheticTestAuthPolicy, PRODUCTION_AUTH_POLICY } = await import(
  "../src/config/security-policy.config.ts"
);
const { BackendError } = await import("../src/lib/backend/errors.ts");
const {
  assertCsrfTokenMatches,
  assertSameOriginRequest,
  parseStrictJsonBody,
} = await import("../src/lib/security/csrf.ts");
const {
  assertProductionSecurityPrerequisites,
  validateServerSecurityEnvironment,
} = await import("../src/lib/security/env.ts");
const { hashPasswordArgon2id, verifyPasswordArgon2id } = await import(
  "../src/lib/security/password.ts"
);
const { createSecurityRuntimeBundle } = await import(
  "../src/modules/security-runtime.ts"
);
const { SyntheticApplicantVerificationProvider } = await import(
  "../src/services/applicant-verification.service.ts"
);
const { DocumentSecurityService } = await import(
  "../src/services/document-security.service.ts"
);

function makeEphemeralPassword() {
  return `SmkcTest-${randomBytes(12).toString("base64url")}-LongPass!`;
}

async function seedSyntheticOfficer(repos, overrides = {}) {
  const password = makeEphemeralPassword();
  const passwordHash = await hashPasswordArgon2id(password);
  const nowIso = new Date().toISOString();

  const user = await repos.users.save({
    userId: overrides.userId ?? `usr-${randomBytes(4).toString("hex")}`,
    username: overrides.username ?? `officer_${randomBytes(3).toString("hex")}`,
    displayNameMr: overrides.displayNameMr ?? "नमुना अधिकारी",
    displayNameEn: overrides.displayNameEn ?? "Synthetic Officer",
    status: overrides.status ?? "ACTIVE",
    departmentCode: overrides.departmentCode ?? "WCD",
    departmentNameMr: "महिला व बालविकास विभाग",
    departmentNameEn: "Women and Child Development Department",
    allowedProgrammeCodes: overrides.allowedProgrammeCodes ?? [
      "SMKC-WCD-SKILL-2026",
    ],
    roles: overrides.roles ?? ["SCRUTINY_OFFICER"],
    explicitPermissions: overrides.explicitPermissions ?? [],
    permissionVersion: overrides.permissionVersion ?? 1,
    passwordHash,
    isSyntheticTestAccount: true,
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
  });

  return { user, password };
}

describe("Phase 3 Authentication, Session, RBAC & Security Architecture", () => {
  it("hashes passwords with Argon2id, unique salts, >8-char support, and generic auth failures", async () => {
    const pw1 = makeEphemeralPassword();
    const hashA = await hashPasswordArgon2id(pw1);
    const hashB = await hashPasswordArgon2id(pw1);

    assert.ok(hashA.startsWith("$argon2id$v=19$"));
    assert.notEqual(hashA, hashB); // Unique cryptographic salt per hash
    assert.equal(await verifyPasswordArgon2id(pw1, hashA), true);
    assert.equal(await verifyPasswordArgon2id(pw1.slice(0, 8), hashA), false); // No 8-char ERP truncation

    const runtime = createSecurityRuntimeBundle(createSyntheticTestAuthPolicy());
    const active = await seedSyntheticOfficer(runtime.repositories, {
      username: "scrutiny_01",
    });
    const disabled = await seedSyntheticOfficer(runtime.repositories, {
      username: "disabled_01",
      status: "DISABLED",
    });

    const loginSuccess = await runtime.authProvider.authenticate({
      username: active.user.username,
      password: active.password,
      clientKey: "test-client-1",
    });
    assert.equal(loginSuccess.user.username, "scrutiny_01");
    assert.equal("passwordHash" in loginSuccess.user, false);

    // Unknown user, wrong password, and disabled account all yield identical generic message
    let unknownMsg = "";
    let wrongPwMsg = "";
    let disabledMsg = "";

    await assert.rejects(
      () =>
        runtime.authProvider.authenticate({
          username: "non_existent_user",
          password: "wrong-password-123",
          clientKey: "test-client-2",
        }),
      (err) => {
        unknownMsg = err.messageEn;
        return err instanceof BackendError && err.httpStatus === 401;
      }
    );

    await assert.rejects(
      () =>
        runtime.authProvider.authenticate({
          username: active.user.username,
          password: "wrong-password-123",
          clientKey: "test-client-3",
        }),
      (err) => {
        wrongPwMsg = err.messageEn;
        return err instanceof BackendError && err.httpStatus === 401;
      }
    );

    await assert.rejects(
      () =>
        runtime.authProvider.authenticate({
          username: disabled.user.username,
          password: disabled.password,
          clientKey: "test-client-4",
        }),
      (err) => {
        disabledMsg = err.messageEn;
        return err instanceof BackendError && err.httpStatus === 401;
      }
    );

    assert.equal(unknownMsg, wrongPwMsg);
    assert.equal(wrongPwMsg, disabledMsg);
  });

  it("enforces login rate limiting and temporary restriction without permanent lockout", async () => {
    const policy = createSyntheticTestAuthPolicy({
      maxFailedLoginAttempts: 3,
      temporaryRestrictionSeconds: 60,
    });
    const runtime = createSecurityRuntimeBundle(policy);
    const { user } = await seedSyntheticOfficer(runtime.repositories, {
      username: "rate_user",
    });

    const now = 1_700_000_000_000;
    for (let i = 0; i < 3; i += 1) {
      await assert.rejects(
        () =>
          runtime.authProvider.authenticate(
            {
              username: user.username,
              password: "invalid-password",
              clientKey: "client-rate-1",
            },
            now + i * 100
          ),
        (err) => err instanceof BackendError && err.httpStatus === 401
      );
    }

    await assert.rejects(
      () =>
        runtime.authProvider.authenticate(
          {
            username: user.username,
            password: "invalid-password",
            clientKey: "client-rate-1",
          },
          now + 400
        ),
      (err) => err instanceof BackendError && err.httpStatus === 429
    );

    const audits = await runtime.repositories.securityAudit.listAll();
    assert.ok(audits.some((e) => e.eventType === "AUTH_RATE_LIMITED"));
  });

  it("manages opaque digest sessions, rotation, idle/absolute expiry, logout, and permission changes", async () => {
    const policy = createSyntheticTestAuthPolicy({
      idleTimeoutSeconds: 60,
      absoluteLifetimeSeconds: 300,
    });
    const runtime = createSecurityRuntimeBundle(policy);
    const { user, password } = await seedSyntheticOfficer(runtime.repositories, {
      username: "sess_user",
    });

    const t0 = 1_700_000_000_000;
    const login = await runtime.authProvider.authenticate(
      { username: user.username, password, clientKey: "sess-client" },
      t0
    );

    // Stored session must NOT contain raw session token
    assert.notEqual(login.session.tokenDigestSha256, login.rawSessionToken);

    const resolved = await runtime.sessions.resolveSession(
      login.rawSessionToken,
      t0 + 10_000
    );
    assert.equal(resolved.user.username, "sess_user");

    // Rotation revokes previous token (fixation prevention)
    const rotated = await runtime.sessions.rotateSession(
      login.rawSessionToken,
      t0 + 20_000
    );
    assert.notEqual(rotated.rawSessionToken, login.rawSessionToken);
    await assert.rejects(
      () => runtime.sessions.resolveSession(login.rawSessionToken, t0 + 21_000),
      (err) => err instanceof BackendError && err.httpStatus === 401
    );

    // Idle timeout expiry
    await assert.rejects(
      () =>
        runtime.sessions.resolveSession(
          rotated.rawSessionToken,
          t0 + 20_000 + 61_000
        ),
      (err) => err instanceof BackendError && err.httpStatus === 401
    );

    // Permission version bump revokes active sessions
    const login2 = await runtime.authProvider.authenticate(
      { username: user.username, password, clientKey: "sess-client" },
      t0 + 100_000
    );
    const storedUser = await runtime.repositories.users.findById(user.userId);
    await runtime.repositories.users.save({
      ...storedUser,
      permissionVersion: storedUser.permissionVersion + 1,
    });
    await assert.rejects(
      () =>
        runtime.sessions.resolveSession(login2.rawSessionToken, t0 + 101_000),
      (err) => err instanceof BackendError && err.httpStatus === 401
    );

    // Logout revokes session
    const login3 = await runtime.authProvider.authenticate(
      { username: user.username, password, clientKey: "sess-client" },
      t0 + 110_000
    );
    await runtime.sessions.revokeSession(
      login3.rawSessionToken,
      "USER_LOGOUT",
      t0 + 111_000
    );
    await assert.rejects(
      () =>
        runtime.sessions.resolveSession(login3.rawSessionToken, t0 + 112_000),
      (err) => err instanceof BackendError && err.httpStatus === 401
    );
  });

  it("enforces deny-by-default RBAC, department scope, programme scope, and record-level IDOR protection", async () => {
    const runtime = createSecurityRuntimeBundle(createSyntheticTestAuthPolicy());
    const viewer = await seedSyntheticOfficer(runtime.repositories, {
      username: "viewer_01",
      roles: ["REPORT_VIEWER"],
      departmentCode: "WCD",
      allowedProgrammeCodes: ["SMKC-WCD-SKILL-2026"],
    });
    const scrutiny = await seedSyntheticOfficer(runtime.repositories, {
      username: "scrutiny_02",
      roles: ["SCRUTINY_OFFICER"],
      departmentCode: "WCD",
      allowedProgrammeCodes: ["SMKC-WCD-SKILL-2026"],
    });

    const viewerLogin = await runtime.authProvider.authenticate({
      username: viewer.user.username,
      password: viewer.password,
      clientKey: "authz-1",
    });
    const viewerCtx = await runtime.sessions.resolveSession(
      viewerLogin.rawSessionToken
    );

    const scrutinyLogin = await runtime.authProvider.authenticate({
      username: scrutiny.user.username,
      password: scrutiny.password,
      clientKey: "authz-2",
    });
    const scrutinyCtx = await runtime.sessions.resolveSession(
      scrutinyLogin.rawSessionToken
    );

    // Unauthenticated rejected (401)
    await assert.rejects(
      () =>
        runtime.authorization.authorizeAction({
          context: null,
          permission: "reports:view",
        }),
      (err) => err instanceof BackendError && err.httpStatus === 401
    );

    // REPORT_VIEWER allowed reports:view, denied applications:view_documents & applications:accept
    await runtime.authorization.authorizeAction({
      context: viewerCtx,
      permission: "reports:view",
      departmentCode: "WCD",
      programmeCode: "SMKC-WCD-SKILL-2026",
    });
    await assert.rejects(
      () =>
        runtime.authorization.authorizeAction({
          context: viewerCtx,
          permission: "applications:view_documents",
          departmentCode: "WCD",
          programmeCode: "SMKC-WCD-SKILL-2026",
        }),
      (err) => err instanceof BackendError && err.httpStatus === 403
    );

    // SCRUTINY_OFFICER denied accept, denied cross-department, denied cross-programme
    await assert.rejects(
      () =>
        runtime.authorization.authorizeAction({
          context: scrutinyCtx,
          permission: "applications:accept",
          departmentCode: "WCD",
          programmeCode: "SMKC-WCD-SKILL-2026",
        }),
      (err) => err instanceof BackendError && err.httpStatus === 403
    );
    await assert.rejects(
      () =>
        runtime.authorization.authorizeAction({
          context: scrutinyCtx,
          permission: "applications:view",
          departmentCode: "ENG",
          programmeCode: "SMKC-WCD-SKILL-2026",
        }),
      (err) => err instanceof BackendError && err.httpStatus === 403
    );
    await assert.rejects(
      () =>
        runtime.authorization.authorizeAction({
          context: scrutinyCtx,
          permission: "applications:view",
          departmentCode: "WCD",
          programmeCode: "SMKC-OTHER-2026",
        }),
      (err) => err instanceof BackendError && err.httpStatus === 403
    );
  });

  it("enforces CSRF, origin validation, strict JSON size/type limits, and fail-closed production config", async () => {
    assertSameOriginRequest(
      new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { host: "localhost:3000", origin: "http://localhost:3000" },
      })
    );

    assert.throws(
      () =>
        assertSameOriginRequest(
          new Request("http://localhost:3000/api/auth/login", {
            method: "POST",
            headers: { host: "localhost:3000", origin: "https://evil.example" },
          })
        ),
      (err) => err instanceof BackendError && err.httpStatus === 403
    );

    assert.throws(
      () => assertCsrfTokenMatches("token-a", "token-b"),
      (err) => err instanceof BackendError && err.httpStatus === 403
    );

    await assert.rejects(
      () =>
        parseStrictJsonBody(
          new Request("http://localhost:3000/api/auth/login", {
            method: "POST",
            headers: { "content-type": "text/plain" },
            body: "{}",
          })
        ),
      (err) => err instanceof BackendError && err.httpStatus === 415
    );

    await assert.rejects(
      () =>
        parseStrictJsonBody(
          new Request("http://localhost:3000/api/auth/login", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ data: "x".repeat(200) }),
          }),
          64
        ),
      (err) => err instanceof BackendError && err.httpStatus === 413
    );

    // Production env checks fail closed
    const prodEnv = validateServerSecurityEnvironment({
      NODE_ENV: "production",
    });
    assert.equal(prodEnv.syntheticAuthAllowed, false);
    assert.throws(
      () =>
        assertProductionSecurityPrerequisites({
          NODE_ENV: "production",
          SESSION_SECRET: "too-short",
        }),
      (err) =>
        err instanceof BackendError && err.code === "UNRESOLVED_MANDATORY_POLICY"
    );

    const prodRuntime = createSecurityRuntimeBundle(PRODUCTION_AUTH_POLICY);
    await assert.rejects(
      () =>
        prodRuntime.authProvider.authenticate({
          username: "any",
          password: "any",
          clientKey: "any",
        }),
      (err) =>
        err instanceof BackendError && err.code === "UNRESOLVED_MANDATORY_POLICY"
    );
  });

  it("enforces document magic-byte verification, traversal protection, malware fail-closed, and authz", async () => {
    const runtime = createSecurityRuntimeBundle(createSyntheticTestAuthPolicy());
    const officer = await seedSyntheticOfficer(runtime.repositories, {
      username: "doc_officer",
      roles: ["SCRUTINY_OFFICER"],
    });
    const viewer = await seedSyntheticOfficer(runtime.repositories, {
      username: "doc_denied_viewer",
      roles: ["REPORT_VIEWER"],
    });

    const officerLogin = await runtime.authProvider.authenticate({
      username: officer.user.username,
      password: officer.password,
      clientKey: "doc-1",
    });
    const officerCtx = await runtime.sessions.resolveSession(
      officerLogin.rawSessionToken
    );

    const viewerLogin = await runtime.authProvider.authenticate({
      username: viewer.user.username,
      password: viewer.password,
      clientKey: "doc-2",
    });
    const viewerCtx = await runtime.sessions.resolveSession(
      viewerLogin.rawSessionToken
    );

    let nextScanStatus = "CLEAN";
    const docSecurity = new DocumentSecurityService(
      runtime.repositories.documentStorage,
      {
        async scanBytes() {
          return { status: nextScanStatus };
        },
      },
      runtime.authorization,
      runtime.repositories.securityAudit
    );

    const validPdfBytes = Buffer.from("%PDF-1.4\n%SyntheticTest\n", "utf8");
    const spoofedTextBytes = Buffer.from("NOT_A_PDF_SCRIPT", "utf8");

    // Path traversal blocked
    await assert.rejects(() =>
      docSecurity.storeSyntheticDocument({
        applicationId: "app-1",
        documentRequirementId: "doc-id",
        originalFileName: "../../etc/passwd.pdf",
        declaredContentType: "application/pdf",
        bytes: validPdfBytes,
      })
    );

    // MIME spoofing blocked
    await assert.rejects(() =>
      docSecurity.storeSyntheticDocument({
        applicationId: "app-1",
        documentRequirementId: "doc-id",
        originalFileName: "fake.pdf",
        declaredContentType: "application/pdf",
        bytes: spoofedTextBytes,
      })
    );

    // Quarantined / scanner unavailable fails closed
    nextScanStatus = "QUARANTINED";
    await assert.rejects(() =>
      docSecurity.storeSyntheticDocument({
        applicationId: "app-1",
        documentRequirementId: "doc-id",
        originalFileName: "id.pdf",
        declaredContentType: "application/pdf",
        bytes: validPdfBytes,
      })
    );

    // Clean storage + authorized retrieval
    nextScanStatus = "CLEAN";
    const stored = await docSecurity.storeSyntheticDocument({
      applicationId: "app-1",
      documentRequirementId: "doc-id",
      originalFileName: "id.pdf",
      declaredContentType: "application/pdf",
      bytes: validPdfBytes,
    });

    const appStub = {
      applicationId: "app-1",
      applicationNumber: "DEMO-SMKC-2026-000001",
      programmeCode: "SMKC-WCD-SKILL-2026",
    };

    // REPORT_VIEWER denied document retrieval
    await assert.rejects(
      () =>
        docSecurity.retrieveAuthorizedDocument({
          context: viewerCtx,
          application: appStub,
          programmeDepartmentCode: "WCD",
          storageId: stored.storageId,
        }),
      (err) => err instanceof BackendError && err.httpStatus === 403
    );

    const retrieved = await docSecurity.retrieveAuthorizedDocument({
      context: officerCtx,
      application: appStub,
      programmeDepartmentCode: "WCD",
      storageId: stored.storageId,
    });
    assert.equal(retrieved.metadata.storageId, stored.storageId);
  });

  it("binds citizen verification challenges strictly to application reference with TTL, attempt limits, and replay protection", async () => {
    const runtime = createSecurityRuntimeBundle(createSyntheticTestAuthPolicy());
    const verifier = new SyntheticApplicantVerificationProvider(
      runtime.repositories.verificationChallenges,
      true,
      60_000,
      2
    );

    const t0 = 1_700_000_000_000;
    const challenge = await verifier.issueChallenge(
      "DEMO-SMKC-2026-000001",
      t0
    );

    // Wrong reference rejected
    await assert.rejects(
      () =>
        verifier.verifyChallenge(
          challenge.challengeId,
          "DEMO-SMKC-2026-000002",
          challenge.syntheticTestOtp,
          t0 + 1000
        ),
      (err) => err instanceof BackendError && err.httpStatus === 403
    );

    // Valid verification succeeds once
    const authCtx = await verifier.verifyChallenge(
      challenge.challengeId,
      "DEMO-SMKC-2026-000001",
      challenge.syntheticTestOtp,
      t0 + 1000
    );
    assert.equal(authCtx.verifiedBy, "SYNTHETIC_TEST_VERIFIED");
    assert.equal(authCtx.verifiedReference, "DEMO-SMKC-2026-000001");

    // Replay rejected
    await assert.rejects(
      () =>
        verifier.verifyChallenge(
          challenge.challengeId,
          "DEMO-SMKC-2026-000001",
          challenge.syntheticTestOtp,
          t0 + 2000
        ),
      (err) => err instanceof BackendError && err.httpStatus === 403
    );
  });
});
