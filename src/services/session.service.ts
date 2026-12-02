import "server-only";
import { randomUUID } from "node:crypto";
import { resolveEffectivePermissions } from "@/config/security-policy.config";
import { BackendError } from "@/lib/backend/errors";
import {
  generateOpaqueToken,
  hashOpaqueTokenSha256,
} from "@/lib/security/session";
import type { ISecurityRepositories } from "@/repositories/security-interfaces";
import type { ActorContext } from "@/types/backend";
import type {
  AdminUserRecord,
  AuthSessionRecord,
  AuthenticatedAdminContext,
  AuthenticationPolicyConfig,
  PublicAdminUserProfile,
} from "@/types/security";

export function toPublicAdminProfile(
  user: AdminUserRecord
): PublicAdminUserProfile {
  return {
    userId: user.userId,
    username: user.username,
    displayNameMr: user.displayNameMr,
    displayNameEn: user.displayNameEn,
    status: user.status,
    departmentCode: user.departmentCode,
    departmentNameMr: user.departmentNameMr,
    departmentNameEn: user.departmentNameEn,
    allowedProgrammeCodes: [...user.allowedProgrammeCodes],
    roles: [...user.roles],
    effectivePermissions: resolveEffectivePermissions(
      user.roles,
      user.explicitPermissions
    ),
    isSyntheticTestAccount: true,
  };
}

export function buildAuthenticatedActorContext(
  user: PublicAdminUserProfile
): ActorContext {
  return {
    actorId: `auth:${user.userId}`,
    actorType: "SYNTHETIC_OFFICER",
    role: "SYNTHETIC_SCRUTINY_OFFICER",
    displayLabelMr: user.displayNameMr,
    displayLabelEn: user.displayNameEn,
    isSyntheticTestActor: true,
  };
}

export class SessionService {
  private readonly repos: ISecurityRepositories;
  private readonly policy: AuthenticationPolicyConfig;

  constructor(
    repos: ISecurityRepositories,
    policy: AuthenticationPolicyConfig
  ) {
    this.repos = repos;
    this.policy = policy;
  }

  async createSession(
    user: AdminUserRecord,
    nowMs: number = Date.now()
  ): Promise<{
    rawSessionToken: string;
    csrfToken: string;
    session: AuthSessionRecord;
  }> {
    if (user.status !== "ACTIVE") {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 403,
        messageEn: "Account is not active.",
        messageMr: "हे खाते सक्रिय नाही.",
      });
    }

    const nowIso = new Date(nowMs).toISOString();
    const active = await this.repos.sessions.listActiveByUserId(user.userId);
    if (active.length >= this.policy.maxConcurrentSessions) {
      const sorted = [...active].sort((a, b) =>
        a.createdAtIso.localeCompare(b.createdAtIso)
      );
      const toRevoke = sorted.slice(
        0,
        active.length - this.policy.maxConcurrentSessions + 1
      );
      for (const old of toRevoke) {
        await this.repos.sessions.update({
          ...old,
          revokedAtIso: nowIso,
          revokeReason: "CONCURRENT_SESSION_LIMIT",
        });
      }
    }

    const rawSessionToken = generateOpaqueToken(32);
    const tokenDigestSha256 = hashOpaqueTokenSha256(rawSessionToken);
    const csrfToken = generateOpaqueToken(24);

    const session: AuthSessionRecord = {
      sessionId: `sess-${randomUUID()}`,
      tokenDigestSha256,
      csrfToken,
      userId: user.userId,
      permissionVersion: user.permissionVersion,
      providerType: this.policy.providerType,
      createdAtIso: nowIso,
      lastSeenAtIso: nowIso,
      idleExpiresAtIso: new Date(
        nowMs + this.policy.idleTimeoutSeconds * 1000
      ).toISOString(),
      absoluteExpiresAtIso: new Date(
        nowMs + this.policy.absoluteLifetimeSeconds * 1000
      ).toISOString(),
      revokedAtIso: null,
      revokeReason: null,
      isSyntheticTestSession: true,
    };

    const stored = await this.repos.sessions.insert(session);
    await this.repos.securityAudit.append({
      eventId: `sec-${randomUUID()}`,
      eventType: "SESSION_CREATED",
      actorId: `auth:${user.userId}`,
      userId: user.userId,
      sessionId: stored.sessionId,
      resourceType: "SESSION",
      resourceId: stored.sessionId,
      permissionChecked: null,
      outcome: "INFO",
      reasonCode: null,
      occurredAtIso: nowIso,
    });

    return {
      rawSessionToken,
      csrfToken,
      session: stored,
    };
  }

  async resolveSession(
    rawSessionToken: string | null | undefined,
    nowMs: number = Date.now()
  ): Promise<AuthenticatedAdminContext> {
    if (!rawSessionToken || !rawSessionToken.trim()) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 401,
        messageEn: "Authentication is required.",
        messageMr: "प्रमाणीकरण (लॉग-इन) आवश्यक आहे.",
      });
    }

    const digest = hashOpaqueTokenSha256(rawSessionToken.trim());
    const session = await this.repos.sessions.findByTokenDigest(digest);
    if (!session) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 401,
        messageEn: "Invalid or unrecognized session.",
        messageMr: "अवैध किंवा अपरिचित सत्र.",
      });
    }

    const nowIso = new Date(nowMs).toISOString();

    if (session.revokedAtIso !== null) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 401,
        messageEn: "Session has been revoked. Please sign in again.",
        messageMr: "सत्र रद्द केले गेले आहे. कृपया पुन्हा लॉग-इन करा.",
      });
    }

    const idleExpired = nowMs > Date.parse(session.idleExpiresAtIso);
    const absExpired = nowMs > Date.parse(session.absoluteExpiresAtIso);
    if (idleExpired || absExpired) {
      await this.repos.sessions.update({
        ...session,
        revokedAtIso: nowIso,
        revokeReason: idleExpired ? "IDLE_TIMEOUT" : "ABSOLUTE_LIFETIME",
      });
      await this.repos.securityAudit.append({
        eventId: `sec-${randomUUID()}`,
        eventType: "SESSION_EXPIRED",
        actorId: `auth:${session.userId}`,
        userId: session.userId,
        sessionId: session.sessionId,
        resourceType: "SESSION",
        resourceId: session.sessionId,
        permissionChecked: null,
        outcome: "DENIED",
        reasonCode: idleExpired ? "IDLE_TIMEOUT" : "ABSOLUTE_LIFETIME",
        occurredAtIso: nowIso,
      });
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 401,
        messageEn: "Session has expired. Please sign in again.",
        messageMr: "सत्राची मुदत संपली आहे. कृपया पुन्हा लॉग-इन करा.",
      });
    }

    const user = await this.repos.users.findById(session.userId);
    if (!user || user.status !== "ACTIVE") {
      await this.repos.sessions.update({
        ...session,
        revokedAtIso: nowIso,
        revokeReason: "ACCOUNT_INACTIVE",
      });
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 401,
        messageEn: "Account is no longer active.",
        messageMr: "खाते सध्या सक्रिय नाही.",
      });
    }

    if (user.permissionVersion !== session.permissionVersion) {
      await this.repos.sessions.update({
        ...session,
        revokedAtIso: nowIso,
        revokeReason: "PERMISSION_VERSION_CHANGED",
      });
      await this.repos.securityAudit.append({
        eventId: `sec-${randomUUID()}`,
        eventType: "SESSION_REVOKED",
        actorId: `auth:${user.userId}`,
        userId: user.userId,
        sessionId: session.sessionId,
        resourceType: "SESSION",
        resourceId: session.sessionId,
        permissionChecked: null,
        outcome: "DENIED",
        reasonCode: "PERMISSION_VERSION_CHANGED",
        occurredAtIso: nowIso,
      });
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 401,
        messageEn:
          "Permissions or account status changed. Please sign in again.",
        messageMr: "परवानग्या किंवा खाते स्थिती बदलली आहे. कृपया पुन्हा लॉग-इन करा.",
      });
    }

    // Slide idle expiry forward bounded by absolute expiry
    const nextIdleMs = Math.min(
      nowMs + this.policy.idleTimeoutSeconds * 1000,
      Date.parse(session.absoluteExpiresAtIso)
    );
    const updatedSession = await this.repos.sessions.update({
      ...session,
      lastSeenAtIso: nowIso,
      idleExpiresAtIso: new Date(nextIdleMs).toISOString(),
    });

    const publicProfile = toPublicAdminProfile(user);
    return {
      session: updatedSession,
      user: publicProfile,
      actor: buildAuthenticatedActorContext(publicProfile),
    };
  }

  async rotateSession(
    rawSessionToken: string,
    nowMs: number = Date.now()
  ): Promise<{
    rawSessionToken: string;
    csrfToken: string;
    session: AuthSessionRecord;
  }> {
    const context = await this.resolveSession(rawSessionToken, nowMs);
    const user = await this.repos.users.findById(context.user.userId);
    if (!user) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 401,
        messageEn: "User account not found.",
        messageMr: "वापरकर्ता खाते आढळले नाही.",
      });
    }

    const nowIso = new Date(nowMs).toISOString();
    await this.repos.sessions.update({
      ...context.session,
      revokedAtIso: nowIso,
      revokeReason: "SESSION_ROTATED",
    });

    const rotated = await this.createSession(user, nowMs);
    await this.repos.securityAudit.append({
      eventId: `sec-${randomUUID()}`,
      eventType: "SESSION_ROTATED",
      actorId: `auth:${user.userId}`,
      userId: user.userId,
      sessionId: rotated.session.sessionId,
      resourceType: "SESSION",
      resourceId: context.session.sessionId,
      permissionChecked: null,
      outcome: "INFO",
      reasonCode: "SESSION_ROTATED",
      occurredAtIso: nowIso,
    });

    return rotated;
  }

  async revokeSession(
    rawSessionToken: string | null | undefined,
    reason: string = "USER_LOGOUT",
    nowMs: number = Date.now()
  ): Promise<void> {
    if (!rawSessionToken) return;
    const digest = hashOpaqueTokenSha256(rawSessionToken.trim());
    const session = await this.repos.sessions.findByTokenDigest(digest);
    if (!session || session.revokedAtIso !== null) return;

    const nowIso = new Date(nowMs).toISOString();
    await this.repos.sessions.update({
      ...session,
      revokedAtIso: nowIso,
      revokeReason: reason,
    });

    await this.repos.securityAudit.append({
      eventId: `sec-${randomUUID()}`,
      eventType: reason === "USER_LOGOUT" ? "SESSION_LOGOUT" : "SESSION_REVOKED",
      actorId: `auth:${session.userId}`,
      userId: session.userId,
      sessionId: session.sessionId,
      resourceType: "SESSION",
      resourceId: session.sessionId,
      permissionChecked: null,
      outcome: "INFO",
      reasonCode: reason,
      occurredAtIso: nowIso,
    });
  }

  async revokeAllUserSessions(
    userId: string,
    reason: string,
    nowMs: number = Date.now()
  ): Promise<number> {
    const nowIso = new Date(nowMs).toISOString();
    const count = await this.repos.sessions.revokeAllForUser(
      userId,
      reason,
      nowIso
    );
    await this.repos.securityAudit.append({
      eventId: `sec-${randomUUID()}`,
      eventType: "SESSION_REVOKED",
      actorId: `auth:${userId}`,
      userId,
      sessionId: null,
      resourceType: "USER",
      resourceId: userId,
      permissionChecked: null,
      outcome: "INFO",
      reasonCode: reason,
      occurredAtIso: nowIso,
    });
    return count;
  }
}
