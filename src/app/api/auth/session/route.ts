import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE_NAME } from "@/config/security-policy.config";
import { apiError, apiSuccess } from "@/lib/backend/api-response";
import { assertSyntheticAuthRuntimeAvailable } from "@/modules/security-runtime";

export async function GET() {
  try {
    const runtime = assertSyntheticAuthRuntimeAvailable();
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;

    if (!rawToken) {
      return apiSuccess({
        authenticated: false,
        user: null,
      });
    }

    const context = await runtime.sessions
      .resolveSession(rawToken)
      .catch(() => null);

    if (!context) {
      return apiSuccess({
        authenticated: false,
        user: null,
      });
    }

    return apiSuccess({
      authenticated: true,
      user: context.user,
      csrfToken: context.session.csrfToken,
      idleExpiresAtIso: context.session.idleExpiresAtIso,
      absoluteExpiresAtIso: context.session.absoluteExpiresAtIso,
    });
  } catch (error) {
    return apiError(error);
  }
}
