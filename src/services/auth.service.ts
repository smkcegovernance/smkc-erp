import "server-only";
import { randomUUID } from "node:crypto";
import { BackendError } from "@/lib/backend/errors";
import { verifyPasswordArgon2id } from "@/lib/security/password";
import { InMemoryRateLimiter } from "@/lib/security/rate-limiter";
import type { ISecurityRepositories } from "@/repositories/security-interfaces";
import {
  SessionService,
  toPublicAdminProfile,
} from "@/services/session.service";
import type {
  AuthSessionRecord,
  AuthenticationPolicyConfig,
  AuthenticationProviderType,
  PublicAdminUserProfile,
} from "@/types/security";

export interface AuthCredentialsInput {
  username: string;
  password: string;
  clientKey: string;
}

export interface LoginSuccessResult {
  rawSessionToken: string;
  csrfToken: string;
  session: AuthSessionRecord;
  user: PublicAdminUserProfile;
}

export interface IAuthenticationProvider {
  readonly providerType: AuthenticationProviderType;
  authenticate(
    input: AuthCredentialsInput,
    nowMs?: number
  ): Promise<LoginSuccessResult>;
}

const GENERIC_AUTH_FAILURE_EN = "Invalid User ID or password.";
const GENERIC_AUTH_FAILURE_MR = "अवैध युजर आयडी किंवा पासवर्ड.";

/**
 * Isolated synthetic authentication provider for Phase 3 testing and guarded local dev.
 * Never activates in production or when `allowSyntheticAuthInCurrentEnv` is false.
 */
export class SyntheticTestAuthProvider implements IAuthenticationProvider {
  readonly providerType = "SYNTHETIC_TEST_PROVIDER" as const;
  private readonly repos: ISecurityRepositories;
  private readonly policy: AuthenticationPolicyConfig;
  private readonly sessionService: SessionService;
  private readonly rateLimiter: InMemoryRateLimiter;

  constructor(
    repos: ISecurityRepositories,
    policy: AuthenticationPolicyConfig,
    sessionService: SessionService,
    rateLimiter: InMemoryRateLimiter
  ) {
    this.repos = repos;
    this.policy = policy;
    this.sessionService = sessionService;
    this.rateLimiter = rateLimiter;
  }

  async authenticate(
    input: AuthCredentialsInput,
    nowMs: number = Date.now()
  ): Promise<LoginSuccessResult> {
    if (!this.policy.allowSyntheticAuthInCurrentEnv) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 403,
        messageEn:
          "Synthetic authentication is disabled in this environment.",
        messageMr: "या वातावरणात प्रायोगिक प्रमाणीकरण बंद आहे.",
      });
    }

    const username = input.username.trim();
    const password = input.password;
    const nowIso = new Date(nowMs).toISOString();

    const rateRule = {
      maxAttempts: this.policy.maxFailedLoginAttempts,
      windowMs: this.policy.failedLoginWindowSeconds * 1000,
      blockDurationMs: this.policy.temporaryRestrictionSeconds * 1000,
    };

    const accountBucketKey = `login:user:${username.toLowerCase()}`;
    const clientBucketKey = `login:client:${input.clientKey}`;

    const accountPreCheck = this.rateLimiter.checkAndRecord(
      accountBucketKey,
      rateRule,
      nowMs,
      false
    );
    const clientPreCheck = this.rateLimiter.checkAndRecord(
      clientBucketKey,
      rateRule,
      nowMs,
      false
    );

    if (!accountPreCheck.allowed || !clientPreCheck.allowed) {
      const retryAfter = Math.max(
        accountPreCheck.retryAfterSeconds,
        clientPreCheck.retryAfterSeconds
      );
      await this.repos.securityAudit.append({
        eventId: `sec-${randomUUID()}`,
        eventType: "AUTH_RATE_LIMITED",
        actorId: "system:auth-rate-limit",
        userId: null,
        sessionId: null,
        resourceType: "AUTH_LOGIN",
        resourceId: username.toLowerCase(),
        permissionChecked: null,
        outcome: "DENIED",
        reasonCode: "TOO_MANY_ATTEMPTS",
        occurredAtIso: nowIso,
      });
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 429,
        messageEn: `Too many failed login attempts. Try again in ${retryAfter} seconds.`,
        messageMr: `लॉग-इनचे खूप जास्त अयशस्वी प्रयत्न झाले आहेत. कृपया ${retryAfter} सेकंदांनी पुन्हा प्रयत्न करा.`,
      });
    }

    const user = username
      ? await this.repos.users.findByUsername(username)
      : null;

    const passwordValid =
      user !== null &&
      password.length > 0 &&
      (await verifyPasswordArgon2id(password, user.passwordHash));

    if (!user || !passwordValid || user.status !== "ACTIVE") {
      this.rateLimiter.checkAndRecord(accountBucketKey, rateRule, nowMs, true);
      this.rateLimiter.checkAndRecord(clientBucketKey, rateRule, nowMs, true);

      await this.repos.securityAudit.append({
        eventId: `sec-${randomUUID()}`,
        eventType: "AUTH_LOGIN_FAILED",
        actorId: "system:auth",
        userId: user?.userId ?? null,
        sessionId: null,
        resourceType: "AUTH_LOGIN",
        resourceId: user?.userId ?? "unknown",
        permissionChecked: null,
        outcome: "DENIED",
        reasonCode: !user
          ? "INVALID_CREDENTIALS"
          : user.status !== "ACTIVE"
            ? "ACCOUNT_INACTIVE"
            : "INVALID_CREDENTIALS",
        occurredAtIso: nowIso,
      });

      // Strictly generic error: never disclose whether account exists or is disabled
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 401,
        messageEn: GENERIC_AUTH_FAILURE_EN,
        messageMr: GENERIC_AUTH_FAILURE_MR,
      });
    }

    this.rateLimiter.reset(accountBucketKey);
    const created = await this.sessionService.createSession(user, nowMs);

    await this.repos.securityAudit.append({
      eventId: `sec-${randomUUID()}`,
      eventType: "AUTH_LOGIN_SUCCESS",
      actorId: `auth:${user.userId}`,
      userId: user.userId,
      sessionId: created.session.sessionId,
      resourceType: "AUTH_LOGIN",
      resourceId: user.userId,
      permissionChecked: null,
      outcome: "ALLOWED",
      reasonCode: null,
      occurredAtIso: nowIso,
    });

    return {
      ...created,
      user: toPublicAdminProfile(user),
    };
  }
}

/**
 * Fail-closed production authentication provider placeholder until SMKC confirms
 * standalone/ERP identity infrastructure and Phase 4 Oracle persistence.
 */
export class PendingProductionAuthProvider implements IAuthenticationProvider {
  readonly providerType = "SMKC_STANDALONE_PENDING" as const;

  async authenticate(): Promise<LoginSuccessResult> {
    throw new BackendError({
      code: "UNRESOLVED_MANDATORY_POLICY",
      httpStatus: 503,
      messageEn:
        "Production officer authentication is unavailable pending approved identity infrastructure and Oracle persistence.",
      messageMr:
        "अधिकृत अधिकारी प्रमाणीकरण प्रणाली व डेटाबेस जोडणी अद्याप प्रलंबित असल्याने लॉग-इन उपलब्ध नाही.",
    });
  }
}
