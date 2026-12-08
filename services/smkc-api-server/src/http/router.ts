import { randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { ApiServerConfig } from "../config/env.ts";
import { ApiError, toSafeApiError } from "../lib/errors.ts";
import { SlidingWindowRateLimiter, logStructuredApiEvent } from "../lib/security.ts";
import type { SmkcApiServices } from "../services/api-services.ts";
import type { ApplicationStatusCode, VerificationStatusCode } from "../types/api.ts";

const MAX_JSON_BYTES = 64 * 1024;

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const ct = String(req.headers["content-type"] ?? "").toLowerCase();
  if (!ct.includes("application/json")) {
    throw new ApiError({
      code: "INVALID_REQUEST",
      httpStatus: 415,
      messageEn: "Content-Type must be application/json.",
      messageMr: "Content-Type हे application/json असणे आवश्यक आहे.",
    });
  }

  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_JSON_BYTES) {
      throw new ApiError({
        code: "INVALID_REQUEST",
        httpStatus: 413,
        messageEn: "Request payload exceeds maximum allowed size.",
        messageMr: "विनंतीचा आकार कमाल मर्यादेपेक्षा जास्त आहे.",
      });
    }
    chunks.push(buf);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new ApiError({
      code: "INVALID_REQUEST",
      httpStatus: 400,
      messageEn: "Malformed JSON body.",
      messageMr: "अवैध JSON तपशील.",
    });
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new ApiError({
      code: "INVALID_REQUEST",
      httpStatus: 400,
      messageEn: "Request body must be a JSON object.",
      messageMr: "विनंतीचा तपशील JSON ऑब्जेक्ट असावा.",
    });
  }
  return parsed as Record<string, unknown>;
}

function sendJson(
  res: ServerResponse,
  statusCode: number,
  body: unknown,
  correlationId: string
): void {
  res.statusCode = statusCode;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("x-correlation-id", correlationId);
  res.setHeader("x-content-type-options", "nosniff");
  res.setHeader("x-frame-options", "DENY");
  res.setHeader("referrer-policy", "strict-origin-when-cross-origin");
  res.setHeader("cache-control", "no-store");
  res.end(JSON.stringify(body));
}

function getBearerOrCookieToken(req: IncomingMessage): string | null {
  const auth = req.headers.authorization;
  if (typeof auth === "string" && auth.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  const cookieHeader = req.headers.cookie;
  if (typeof cookieHeader === "string") {
    for (const part of cookieHeader.split(";")) {
      const [k, ...rest] = part.trim().split("=");
      if (k === "smkc_api_session") {
        return decodeURIComponent(rest.join("="));
      }
    }
  }
  return null;
}

export function createApiRequestHandler(options: {
  config: ApiServerConfig;
  services: SmkcApiServices;
  checkDatabaseHealth: () => Promise<boolean>;
}) {
  const { config, services, checkDatabaseHealth } = options;
  const apiRateLimiter = new SlidingWindowRateLimiter();

  return async function handleRequest(
    req: IncomingMessage,
    res: ServerResponse
  ): Promise<void> {
    const startMs = Date.now();
    const rawCorr = req.headers["x-correlation-id"];
    const correlationId =
      typeof rawCorr === "string" && /^[a-zA-Z0-9_-]{8,64}$/.test(rawCorr)
        ? rawCorr
        : randomUUID();
    const method = (req.method ?? "GET").toUpperCase();
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
    const pathname = url.pathname;
    let actorId = "anonymous";

    try {
      // Strict CORS allowlist (never `*` with credentials)
      const origin = req.headers.origin;
      if (typeof origin === "string" && origin.length > 0) {
        if (!config.allowedPortalOrigins.includes(origin)) {
          throw new ApiError({
            code: "FORBIDDEN_OPERATION",
            messageEn: "Origin is not allowed by API CORS policy.",
            messageMr: "हे मूळ (Origin) API CORS धोरणानुसार अनुज्ञेय नाही.",
          });
        }
        res.setHeader("access-control-allow-origin", origin);
        res.setHeader("access-control-allow-credentials", "true");
        res.setHeader(
          "access-control-allow-headers",
          "content-type, authorization, x-correlation-id, x-smkc-csrf-token"
        );
        res.setHeader(
          "access-control-allow-methods",
          "GET, POST, PUT, OPTIONS"
        );
        res.setHeader("vary", "Origin");
      }

      if (method === "OPTIONS") {
        res.statusCode = 204;
        res.end();
        return;
      }

      // 1. Health endpoint (sanitized)
      if (method === "GET" && pathname === "/api/v1/health") {
        const dbHealthy = await checkDatabaseHealth();
        sendJson(
          res,
          200,
          {
            ok: true,
            data: {
              status: "available",
              apiVersion: "v1",
              databaseHealthy: dbHealthy,
            },
          },
          correlationId
        );
        return;
      }

      // 2. Public Catalogue
      if (method === "GET" && pathname === "/api/v1/programmes") {
        const data = await services.getProgrammes();
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      let match = /^\/api\/v1\/programmes\/([^/]+)$/.exec(pathname);
      if (method === "GET" && match) {
        const data = await services.getProgrammeByCode(decodeURIComponent(match[1]!));
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      match = /^\/api\/v1\/programmes\/([^/]+)\/courses$/.exec(pathname);
      if (method === "GET" && match) {
        const data = await services.getProgrammeCourses(decodeURIComponent(match[1]!));
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      match = /^\/api\/v1\/courses\/([^/]+)$/.exec(pathname);
      if (method === "GET" && match) {
        const data = await services.getCourseDetailBySlug(decodeURIComponent(match[1]!));
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      match = /^\/api\/v1\/courses\/([^/]+)\/availability$/.exec(pathname);
      if (method === "GET" && match) {
        const data = await services.getCourseAvailability(decodeURIComponent(match[1]!));
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      // 3. Applications (Submission, Acknowledgement, Tracking)
      if (method === "POST" && pathname === "/api/v1/applications") {
        apiRateLimiter.consume(
          `submit:${req.headers.host ?? "local"}`,
          60,
          60 * 1000,
          60 * 1000
        );
        const body = await readJsonBody(req);
        const callerKey = String(req.headers["x-smkc-caller-context"] ?? req.headers.host ?? "portal");
        const data = await services.submitApplication(body, callerKey, correlationId);
        sendJson(res, 201, { ok: true, data }, correlationId);
        return;
      }

      match = /^\/api\/v1\/applications\/([^/]+)\/acknowledgement$/.exec(pathname);
      if (method === "GET" && match) {
        const data = await services.getAcknowledgement(decodeURIComponent(match[1]!));
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      if (method === "POST" && pathname === "/api/v1/applications/track/challenge") {
        apiRateLimiter.consume(
          `track-challenge:${req.headers.host ?? "local"}`,
          20,
          60 * 1000,
          60 * 1000
        );
        const body = await readJsonBody(req);
        const data = await services.issueTrackingChallenge(
          String(body.applicationNumber ?? "")
        );
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      if (method === "POST" && pathname === "/api/v1/applications/track") {
        apiRateLimiter.consume(
          `track:${req.headers.host ?? "local"}`,
          30,
          60 * 1000,
          60 * 1000
        );
        const body = await readJsonBody(req);
        const data = await services.trackApplication({
          applicationNumber: String(body.applicationNumber ?? ""),
          challengeId: String(body.challengeId ?? ""),
          otpCode: String(body.otpCode ?? ""),
        });
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      // 4. Authentication
      if (method === "POST" && pathname === "/api/v1/auth/login") {
        const body = await readJsonBody(req);
        const result = await services.login(
          String(body.username ?? ""),
          String(body.password ?? ""),
          String(req.headers.host ?? "local")
        );
        actorId = `user:${result.user.userId}`;
        sendJson(
          res,
          200,
          {
            ok: true,
            data: {
              authenticated: true,
              token: result.rawToken,
              csrfToken: result.csrfToken,
              user: result.user,
            },
          },
          correlationId
        );
        return;
      }

      if (method === "POST" && pathname === "/api/v1/auth/logout") {
        const token = getBearerOrCookieToken(req);
        await services.logout(token);
        sendJson(res, 200, { ok: true, data: { authenticated: false } }, correlationId);
        return;
      }

      if (method === "GET" && pathname === "/api/v1/auth/session") {
        const token = getBearerOrCookieToken(req);
        const auth = await services.resolveSession(token);
        actorId = `user:${auth.user.userId}`;
        sendJson(
          res,
          200,
          { ok: true, data: { authenticated: true, user: auth.user } },
          correlationId
        );
        return;
      }

      // 5. Admin Protected Routes
      const auth = await services.resolveSession(getBearerOrCookieToken(req));
      actorId = `user:${auth.user.userId}`;
      const progCode = url.searchParams.get("programmeCode") ?? "SMKC-WCD-SKILL-2026";

      if (method === "GET" && pathname === "/api/v1/admin/dashboard") {
        const data = await services.getDashboardReport(auth, progCode);
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      if (method === "GET" && pathname === "/api/v1/admin/applications") {
        const statusParam = url.searchParams.get("status") as ApplicationStatusCode | null;
        const data = await services.listAdminApplications(
          auth,
          progCode,
          statusParam ?? undefined
        );
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      match = /^\/api\/v1\/admin\/applications\/([^/]+)$/.exec(pathname);
      if (method === "GET" && match) {
        const data = await services.getAdminApplicationDetail(
          auth,
          decodeURIComponent(match[1]!)
        );
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      match = /^\/api\/v1\/admin\/applications\/([^/]+)\/start-scrutiny$/.exec(pathname);
      if (method === "POST" && match) {
        const data = await services.startScrutiny(
          auth,
          decodeURIComponent(match[1]!),
          correlationId
        );
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      match = /^\/api\/v1\/admin\/applications\/([^/]+)\/eligibility\/([^/]+)$/.exec(
        pathname
      );
      if (method === "PUT" && match) {
        const body = await readJsonBody(req);
        const data = await services.verifyEligibilityCriterion(
          auth,
          decodeURIComponent(match[1]!),
          decodeURIComponent(match[2]!),
          String(body.status ?? "PENDING") as VerificationStatusCode,
          String(body.remarks ?? ""),
          correlationId
        );
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      match = /^\/api\/v1\/admin\/applications\/([^/]+)\/documents\/([^/]+)$/.exec(
        pathname
      );
      if (method === "PUT" && match) {
        const body = await readJsonBody(req);
        const data = await services.verifyDocumentItem(
          auth,
          decodeURIComponent(match[1]!),
          decodeURIComponent(match[2]!),
          String(body.status ?? "PENDING") as VerificationStatusCode,
          String(body.remarks ?? ""),
          correlationId
        );
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      match = /^\/api\/v1\/admin\/applications\/([^/]+)\/accept$/.exec(pathname);
      if (method === "POST" && match) {
        const data = await services.acceptApplication(
          auth,
          decodeURIComponent(match[1]!),
          correlationId
        );
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      match = /^\/api\/v1\/admin\/applications\/([^/]+)\/reject$/.exec(pathname);
      if (method === "POST" && match) {
        const body = await readJsonBody(req);
        const data = await services.rejectApplication(
          auth,
          decodeURIComponent(match[1]!),
          String(body.rejectionReason ?? ""),
          correlationId
        );
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      if (method === "GET" && pathname === "/api/v1/admin/reports/programme") {
        const data = await services.getDashboardReport(auth, progCode);
        sendJson(res, 200, { ok: true, data }, correlationId);
        return;
      }

      if (method === "GET" && pathname === "/api/v1/admin/reports/courses") {
        const report = await services.getDashboardReport(auth, progCode);
        sendJson(res, 200, { ok: true, data: report.courses }, correlationId);
        return;
      }

      throw new ApiError({
        code: "INVALID_REQUEST",
        httpStatus: 404,
        messageEn: `Endpoint not found: ${method} ${pathname}`,
        messageMr: `API मार्ग उपलब्ध नाही: ${method} ${pathname}`,
      });
    } catch (err) {
      const safeErr = toSafeApiError(err);
      sendJson(
        res,
        safeErr.httpStatus,
        safeErr.toSafePayload(correlationId),
        correlationId
      );
      logStructuredApiEvent({
        level: safeErr.httpStatus >= 500 ? "ERROR" : "WARN",
        route: pathname,
        method,
        statusCode: safeErr.httpStatus,
        durationMs: Date.now() - startMs,
        correlationId,
        actorId,
        outcome: safeErr.code,
      });
      return;
    }
  };
}
