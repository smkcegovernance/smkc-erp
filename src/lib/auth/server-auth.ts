import "server-only";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE_NAME } from "@/config/security-policy.config";
import { BackendError } from "@/lib/backend/errors";
import { assertSameOriginRequest, assertCsrfTokenMatches } from "@/lib/security/csrf";
import { validateServerSecurityEnvironment } from "@/lib/security/env";
import { getServerSecurityRuntime } from "@/modules/security-runtime";
import type {
  AdminPermission,
  AuthenticatedAdminContext,
} from "@/types/security";

export async function resolveOptionalAdminSession(): Promise<AuthenticatedAdminContext | null> {
  const env = validateServerSecurityEnvironment();
  if (!env.syntheticAuthAllowed) {
    return null;
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return null;
  }

  const runtime = getServerSecurityRuntime();
  return runtime.sessions.resolveSession(rawToken).catch(() => null);
}

/**
 * Enforces server-side authentication, RBAC permission, and optional department/programme scope
 * for administrative API routes. Never trusts NODE_ENV alone or client-supplied role headers.
 */
export async function requireAuthenticatedAdminApi(options: {
  request: Request;
  permission: AdminPermission;
  departmentCode?: string;
  programmeCode?: string;
  requireCsrf?: boolean;
}): Promise<AuthenticatedAdminContext> {
  const env = validateServerSecurityEnvironment();
  if (!env.syntheticAuthAllowed) {
    throw new BackendError({
      code: "UNAUTHORIZED_OPERATION",
      httpStatus: 403,
      messageEn:
        "Administrative APIs are disabled outside isolated local testing until Phase 3/4 production readiness.",
      messageMr:
        "प्रशासकीय API सेवा उत्पादन मोडमध्ये बंद आहेत.",
    });
  }

  if (options.requireCsrf) {
    assertSameOriginRequest(options.request);
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  const runtime = getServerSecurityRuntime();

  const context = await runtime.sessions
    .resolveSession(rawToken)
    .catch((err) => {
      throw err instanceof BackendError
        ? err
        : new BackendError({
            code: "UNAUTHORIZED_OPERATION",
            httpStatus: 401,
            messageEn: "Authentication is required.",
            messageMr: "प्रमाणीकरण आवश्यक आहे.",
          });
    });

  if (options.requireCsrf) {
    assertCsrfTokenMatches(
      context.session.csrfToken,
      options.request.headers.get("x-smkc-csrf-token")
    );
  }

  await runtime.authorization.authorizeAction({
    context,
    permission: options.permission,
    departmentCode: options.departmentCode,
    programmeCode: options.programmeCode,
    resourceType: "ADMIN_API",
  });

  return context;
}
