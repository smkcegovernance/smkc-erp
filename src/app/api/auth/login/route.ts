import { NextResponse } from "next/server";
import {
  ADMIN_CSRF_COOKIE_NAME,
  ADMIN_SESSION_COOKIE_NAME,
} from "@/config/security-policy.config";
import { apiError } from "@/lib/backend/api-response";
import { BackendError } from "@/lib/backend/errors";
import {
  assertSameOriginRequest,
  parseStrictJsonBody,
} from "@/lib/security/csrf";
import { resolveRateLimitClientKey } from "@/lib/security/rate-limiter";
import { buildAdminSessionCookieAttributes } from "@/lib/security/session";
import { assertSyntheticAuthRuntimeAvailable } from "@/modules/security-runtime";

const ALLOWED_LOGIN_KEYS = new Set(["username", "password"]);

export async function POST(request: Request) {
  try {
    const runtime = assertSyntheticAuthRuntimeAvailable();
    assertSameOriginRequest(request);

    const body = await parseStrictJsonBody(request);
    for (const key of Object.keys(body)) {
      if (!ALLOWED_LOGIN_KEYS.has(key)) {
        throw new BackendError({
          code: "INVALID_REQUEST",
          messageEn: `Unexpected login property: ${key}`,
          messageMr: `लॉग-इन विनंतीत अनपेक्षित घटक: ${key}`,
        });
      }
    }

    const username = typeof body.username === "string" ? body.username : "";
    const password = typeof body.password === "string" ? body.password : "";

    const result = await runtime.authProvider.authenticate({
      username,
      password,
      clientKey: resolveRateLimitClientKey(request, false),
    });

    const isProd = process.env.NODE_ENV === "production";
    const cookieAttrs = buildAdminSessionCookieAttributes(
      runtime.policy.absoluteLifetimeSeconds,
      isProd
    );

    const response = NextResponse.json(
      {
        ok: true,
        data: {
          authenticated: true,
          user: result.user,
          csrfToken: result.csrfToken,
        },
      },
      { status: 200 }
    );

    response.cookies.set(
      ADMIN_SESSION_COOKIE_NAME,
      result.rawSessionToken,
      cookieAttrs
    );
    response.cookies.set(ADMIN_CSRF_COOKIE_NAME, result.csrfToken, {
      httpOnly: false,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      maxAge: runtime.policy.absoluteLifetimeSeconds,
    });

    return response;
  } catch (error) {
    return apiError(error);
  }
}
