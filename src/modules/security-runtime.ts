import "server-only";
import {
  PRODUCTION_AUTH_POLICY,
  createSyntheticTestAuthPolicy,
} from "@/config/security-policy.config";
import { BackendError } from "@/lib/backend/errors";
import { validateServerSecurityEnvironment } from "@/lib/security/env";
import { InMemoryRateLimiter } from "@/lib/security/rate-limiter";
import { createInMemorySecurityRepositories } from "@/repositories/in-memory/in-memory-security-store";
import type { ISecurityRepositories } from "@/repositories/security-interfaces";
import {
  PendingProductionAuthProvider,
  SyntheticTestAuthProvider,
  type IAuthenticationProvider,
} from "@/services/auth.service";
import { AuthorizationService } from "@/services/authorization.service";
import { SessionService } from "@/services/session.service";
import type { AuthenticationPolicyConfig } from "@/types/security";

export interface SecurityRuntimeBundle {
  readonly policy: AuthenticationPolicyConfig;
  readonly repositories: ISecurityRepositories;
  readonly sessions: SessionService;
  readonly authProvider: IAuthenticationProvider;
  readonly authorization: AuthorizationService;
  readonly rateLimiter: InMemoryRateLimiter;
}

const GLOBAL_KEY = "__SMKC_PHASE3_DEV_SECURITY_RUNTIME__";

export function createSecurityRuntimeBundle(
  policy: AuthenticationPolicyConfig,
  repositories: ISecurityRepositories = createInMemorySecurityRepositories()
): SecurityRuntimeBundle {
  const rateLimiter = new InMemoryRateLimiter();
  const sessions = new SessionService(repositories, policy);
  const authorization = new AuthorizationService(repositories.securityAudit);
  const authProvider: IAuthenticationProvider =
    policy.allowSyntheticAuthInCurrentEnv
      ? new SyntheticTestAuthProvider(repositories, policy, sessions, rateLimiter)
      : new PendingProductionAuthProvider();

  return {
    policy,
    repositories,
    sessions,
    authProvider,
    authorization,
    rateLimiter,
  };
}

/**
 * Resolves the active server security runtime.
 *
 * - In production (`NODE_ENV === "production"`), ALWAYS returns a fail-closed
 *   `PRODUCTION_AUTH_POLICY` bundle with `PendingProductionAuthProvider`.
 * - In local development (`syntheticAuthAllowed === true`), returns a single-process
 *   in-memory test runtime (strictly unsuitable for multi-instance production).
 */
export function getServerSecurityRuntime(): SecurityRuntimeBundle {
  const env = validateServerSecurityEnvironment();
  if (!env.syntheticAuthAllowed) {
    return createSecurityRuntimeBundle(PRODUCTION_AUTH_POLICY);
  }

  const globalObj = globalThis as Record<string, unknown>;
  if (!globalObj[GLOBAL_KEY]) {
    globalObj[GLOBAL_KEY] = createSecurityRuntimeBundle(
      createSyntheticTestAuthPolicy()
    );
  }
  return globalObj[GLOBAL_KEY] as SecurityRuntimeBundle;
}

export function assertSyntheticAuthRuntimeAvailable(): SecurityRuntimeBundle {
  const env = validateServerSecurityEnvironment();
  if (!env.syntheticAuthAllowed) {
    throw new BackendError({
      code: "UNRESOLVED_MANDATORY_POLICY",
      httpStatus: 503,
      messageEn:
        "Authentication is unavailable in production pending approved SMKC identity provider and Oracle session persistence.",
      messageMr:
        "अधिकृत ओळख व डेटाबेस सत्र प्रणाली अद्याप प्रलंबित असल्याने लॉग-इन सेवा बंद आहे.",
    });
  }
  return getServerSecurityRuntime();
}
