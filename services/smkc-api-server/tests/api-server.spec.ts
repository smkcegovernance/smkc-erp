import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { describe, it } from "node:test";
import { loadApiServerConfig } from "../src/config/env.ts";
import { createApiRequestHandler } from "../src/http/router.ts";
import { hashPasswordArgon2id } from "../src/lib/security.ts";
import { InMemoryApiRepositories } from "../src/repositories/memory/in-memory-repositories.ts";
import { SmkcApiServices } from "../src/services/api-services.ts";

async function startTestApiServer(repos: InMemoryApiRepositories) {
  const config = loadApiServerConfig({
    API_ENVIRONMENT: "test",
    ALLOWED_PORTAL_ORIGINS: "http://localhost:3000",
    ALLOW_SYNTHETIC_TEST_MODE: "true",
  });
  const services = new SmkcApiServices({
    repos,
    allowSyntheticAuth: true,
  });
  const handler = createApiRequestHandler({
    config,
    services,
    checkDatabaseHealth: async () => false, // Explicit: mocked adapter, not Oracle
  });

  const server: Server = createServer(handler);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${addr.port}`,
    services,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}

interface ApiTestResponse {
  ok: boolean;
  data: {
    databaseHealthy?: boolean;
    length?: number;
    course?: { listedSeatCapacity: number };
    criteria?: unknown[];
    replayedFromIdempotency?: boolean;
    acknowledgement?: { applicationNumber: string };
    applicationNumber?: string;
    token?: string;
    courses?: unknown[];
  };
  error?: {
    code?: string;
    correlationId?: string;
  };
}

async function jsonOf(res: Response): Promise<ApiTestResponse> {
  return (await res.json()) as ApiTestResponse;
}

function makePayload(slug: string, idempotencyKey: string, name = "Kum. Test Citizen") {
  return {
    idempotencyKey,
    programmeCode: "SMKC-WCD-SKILL-2026",
    courseSlug: slug,
    applicant: {
      fullName: name,
      genderCode: "female",
      dateOfBirthIso: "1999-03-10",
      mobileNumber: "9000000001",
      emailAddress: "demo@example.invalid",
      highestEducationCode: "10th_ssc",
      addressLine: "Sample Ward, Sangli",
      claimedCityCode: "sangli",
      pinCode: "416416",
      residenceProofType: "ration_card",
    },
    eligibilityResponses: [],
    documents: [],
    declarationAccepted: true,
  };
}

describe("Phase 4B External API Server (/api/v1) — Synthetic Test Adapter Suite", () => {
  it("serves sanitized health, programme/course catalogue, and rejects closed registration", async () => {
    const repos = new InMemoryApiRepositories({ registrationOpen: false });
    const srv = await startTestApiServer(repos);
    try {
      const health = await jsonOf(await fetch(`${srv.baseUrl}/api/v1/health`));
      assert.equal(health.ok, true);
      assert.equal(health.data.databaseHealthy, false);
      assert.equal("host" in health.data, false);

      const coursesRes = await jsonOf(
        await fetch(`${srv.baseUrl}/api/v1/programmes/SMKC-WCD-SKILL-2026/courses`)
      );
      assert.equal(coursesRes.data.length, 19);

      const detailRes = await jsonOf(
        await fetch(`${srv.baseUrl}/api/v1/courses/tally-basic`)
      );
      assert.equal(detailRes.data.course?.listedSeatCapacity, 60);
      assert.ok((detailRes.data.criteria?.length ?? 0) > 0);

      const closedSubmit = await fetch(`${srv.baseUrl}/api/v1/applications`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(makePayload("tally-basic", "closed-test-key-01")),
      });
      assert.equal(closedSubmit.status, 403);
      const closedBody = await jsonOf(closedSubmit);
      assert.equal(closedBody.error?.code, "REGISTRATION_UNAVAILABLE");
      assert.ok(closedBody.error?.correlationId);
    } finally {
      await srv.close();
    }
  });

  it("handles concurrent last-slot race, idempotency replay/conflict, rollback, and tracking verification", async () => {
    let failInsert = false;
    const repos = new InMemoryApiRepositories({
      registrationOpen: true,
      testLimitBySlug: { "tally-basic": 1, "beauty-parlour": 2 },
      onBeforeStep(step) {
        if (failInsert && step === "idempotency.insert") {
          throw new Error("Simulated Oracle failure");
        }
      },
    });
    const srv = await startTestApiServer(repos);

    try {
      // 1. Rollback test: simulated failure leaves capacity = 0
      failInsert = true;
      const failedRes = await fetch(`${srv.baseUrl}/api/v1/applications`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-smkc-caller-context": "ctx-a" },
        body: JSON.stringify(makePayload("tally-basic", "rollback-key-0001")),
      });
      assert.equal(failedRes.status, 500);
      const capAfterFail = await repos.getCourseCapacity(1);
      assert.equal(capAfterFail?.receivedCount, 0);
      failInsert = false;

      // 2. Concurrent last-slot race (3 requests competing for 1 slot on tally-basic)
      const race = await Promise.all(
        [1, 2, 3].map((i) =>
          fetch(`${srv.baseUrl}/api/v1/applications`, {
            method: "POST",
            headers: { "content-type": "application/json", "x-smkc-caller-context": `ctx-${i}` },
            body: JSON.stringify(
              makePayload("tally-basic", `race-key-000${i}`, `Applicant ${i}`)
            ),
          })
        )
      );
      const statuses = race.map((r) => r.status).sort();
      assert.deepEqual(statuses, [201, 409, 409]);

      const winnerIdx = race.findIndex((r) => r.status === 201);
      const winnerBody = await jsonOf(race[winnerIdx]!);
      const winnerRef = winnerBody.data.acknowledgement?.applicationNumber ?? "";
      const winnerCtx = `ctx-${winnerIdx + 1}`;
      const winnerKey = `race-key-000${winnerIdx + 1}`;

      // 3. Idempotent retry AFTER permanent closure still returns committed acknowledgement
      const replayRes = await fetch(`${srv.baseUrl}/api/v1/applications`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-smkc-caller-context": winnerCtx },
        body: JSON.stringify(
          makePayload("tally-basic", winnerKey, `Applicant ${winnerIdx + 1}`)
        ),
      });
      assert.equal(replayRes.status, 201);
      const replayBody = await jsonOf(replayRes);
      assert.equal(replayBody.data.replayedFromIdempotency, true);
      assert.equal(replayBody.data.acknowledgement?.applicationNumber, winnerRef);

      // 4. Conflicting payload on same idempotency key returns 409
      const conflictRes = await fetch(`${srv.baseUrl}/api/v1/applications`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-smkc-caller-context": winnerCtx },
        body: JSON.stringify(
          makePayload("tally-basic", winnerKey, "Modified Name Conflict")
        ),
      });
      assert.equal(conflictRes.status, 409);

      // 5. Independent course capacity remains open
      const beautyRes = await fetch(`${srv.baseUrl}/api/v1/applications`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-smkc-caller-context": "ctx-b" },
        body: JSON.stringify(makePayload("beauty-parlour", "beauty-key-0001")),
      });
      assert.equal(beautyRes.status, 201);

      // 6. Tracking requires valid reference-bound verification challenge & resists replay
      const unauthTrack = await fetch(`${srv.baseUrl}/api/v1/applications/track`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          applicationNumber: winnerRef,
          challengeId: "fake",
          otpCode: "000000",
        }),
      });
      assert.equal(unauthTrack.status, 403);

      const chal = await srv.services.issueTrackingChallenge(winnerRef);
      const okTrack = await fetch(`${srv.baseUrl}/api/v1/applications/track`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          applicationNumber: winnerRef,
          challengeId: chal.challengeId,
          otpCode: chal.syntheticTestOtp,
        }),
      });
      assert.equal(okTrack.status, 200);
      const trackJson = await jsonOf(okTrack);
      assert.equal(trackJson.data.applicationNumber, winnerRef);

      const replayTrack = await fetch(`${srv.baseUrl}/api/v1/applications/track`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          applicationNumber: winnerRef,
          challengeId: chal.challengeId,
          otpCode: chal.syntheticTestOtp,
        }),
      });
      assert.equal(replayTrack.status, 403);
    } finally {
      await srv.close();
    }
  });

  it("enforces Argon2id auth, RBAC, CORS, scrutiny, concurrent decisions, and BR-03/BR-04/BR-08", async () => {
    const repos = new InMemoryApiRepositories({
      registrationOpen: true,
      testLimitBySlug: { "tally-basic": 1 },
    });
    const adminPass = randomBytes(12).toString("base64url");
    const viewerPass = randomBytes(12).toString("base64url");

    await repos.seedAdminUser({
      userId: 101,
      username: "dept_admin_test",
      displayNameMr: "विभाग अधिकारी",
      displayNameEn: "Dept Officer",
      accountStatus: "ACTIVE",
      departmentCode: "WCD",
      passwordHash: await hashPasswordArgon2id(adminPass),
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
      userId: 102,
      username: "report_viewer_test",
      displayNameMr: "अहवाल दर्शक",
      displayNameEn: "Report Viewer",
      accountStatus: "ACTIVE",
      departmentCode: "WCD",
      passwordHash: await hashPasswordArgon2id(viewerPass),
      permissionVersion: 1,
      isSynthetic: true,
      roles: ["REPORT_VIEWER"],
      effectivePermissions: ["dashboard:view", "reports:view"],
      allowedProgrammeCodes: ["SMKC-WCD-SKILL-2026"],
    });

    const srv = await startTestApiServer(repos);
    try {
      // Disallowed CORS origin rejected
      const badCors = await fetch(`${srv.baseUrl}/api/v1/programmes`, {
        headers: { origin: "https://evil.example" },
      });
      assert.equal(badCors.status, 403);

      // Submit 1 tally-basic application (exhausts slot)
      const subRes = await jsonOf(
        await fetch(`${srv.baseUrl}/api/v1/applications`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(makePayload("tally-basic", "admin-flow-key-01")),
        })
      );
      const appRef = subRes.data.acknowledgement?.applicationNumber ?? "";

      // Login Dept Officer + Report Viewer
      const adminLogin = await jsonOf(
        await fetch(`${srv.baseUrl}/api/v1/auth/login`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ username: "dept_admin_test", password: adminPass }),
        })
      );
      const adminToken = adminLogin.data.token;

      const viewerLogin = await jsonOf(
        await fetch(`${srv.baseUrl}/api/v1/auth/login`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ username: "report_viewer_test", password: viewerPass }),
        })
      );
      const viewerToken = viewerLogin.data.token;

      // Viewer can view reports, denied start-scrutiny
      const viewerDash = await fetch(`${srv.baseUrl}/api/v1/admin/reports/programme`, {
        headers: { authorization: `Bearer ${viewerToken}` },
      });
      assert.equal(viewerDash.status, 200);

      const viewerScrutiny = await fetch(
        `${srv.baseUrl}/api/v1/admin/applications/${appRef}/start-scrutiny`,
        {
          method: "POST",
          headers: { authorization: `Bearer ${viewerToken}` },
        }
      );
      assert.equal(viewerScrutiny.status, 403);

      // Start scrutiny as Dept Officer
      const startRes = await fetch(
        `${srv.baseUrl}/api/v1/admin/applications/${appRef}/start-scrutiny`,
        {
          method: "POST",
          headers: { authorization: `Bearer ${adminToken}` },
        }
      );
      assert.equal(startRes.status, 200);

      // Blank rejection reason rejected (BR-08)
      const blankReject = await fetch(
        `${srv.baseUrl}/api/v1/admin/applications/${appRef}/reject`,
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ rejectionReason: "   " }),
        }
      );
      assert.equal(blankReject.status, 422);

      // Concurrent conflicting decisions (accept vs reject) -> strictly 1 succeeds, 1 fails 409
      const [decA, decB] = await Promise.all([
        fetch(`${srv.baseUrl}/api/v1/admin/applications/${appRef}/reject`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ rejectionReason: "Incomplete documents." }),
        }),
        fetch(`${srv.baseUrl}/api/v1/admin/applications/${appRef}/accept`, {
          method: "POST",
          headers: { authorization: `Bearer ${adminToken}` },
        }),
      ]);
      assert.deepEqual([decA.status, decB.status].sort(), [200, 409]);

      // Capacity remains closed and receivedCount = 1 even if rejected (BR-03, BR-04)
      const tallyCap = await repos.getCourseCapacity(1);
      assert.equal(tallyCap?.receivedCount, 1);
      assert.equal(tallyCap?.isPermanentlyClosed, true);

      // Logout revokes token
      await fetch(`${srv.baseUrl}/api/v1/auth/logout`, {
        method: "POST",
        headers: { authorization: `Bearer ${adminToken}` },
      });
      const afterLogout = await fetch(`${srv.baseUrl}/api/v1/auth/session`, {
        headers: { authorization: `Bearer ${adminToken}` },
      });
      assert.equal(afterLogout.status, 401);
    } finally {
      await srv.close();
    }
  });
});
