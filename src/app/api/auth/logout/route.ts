import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ADMIN_CSRF_COOKIE_NAME,
  ADMIN_SESSION_COOKIE_NAME,
} from "@/config/security-policy.config";
import { apiError } from "@/lib/backend/api-response";
import {
  assertCsrfTokenMatches,
  assertSameOriginRequest,
} from "@/lib/security/csrf";
import { assertSyntheticAuthRuntimeAvailable } from "@/modules/security-runtime";

export async function POST(request: Request) {
  try {
    const runtime = assertSyntheticAuthRuntimeAvailable();
    assertSameOriginRequest(request);

    const cookieStore = await cookies();
    const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
    if (rawToken) {
      const resolved = await runtime.sessions
        .resolveSession(rawToken)
        .catch(() => null);
      if (resolved) {
        const providedCsrf = request.headers.get("x-smkc-csrf-token");
        assertCsrfTokenMatches(resolved.session.csrfToken, providedCsrf);
      }
      await runtime.sessions.revokeSession(rawToken, "USER_LOGOUT");
    }

    const response = NextResponse.json(
      { ok: true, data: { authenticated: false } },
      { status: 200 }
    );

    response.cookies.set(ADMIN_SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    response.cookies.set(ADMIN_CSRF_COOKIE_NAME, "", {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    return apiError(error);
  }
}
