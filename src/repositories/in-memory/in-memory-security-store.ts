import "server-only";
import type {
  IAdminUserRepository,
  IApplicantVerificationChallengeRepository,
  IPrivateDocumentStorageAdapter,
  ISecurityAuditRepository,
  ISecurityRepositories,
  ISessionRepository,
} from "@/repositories/security-interfaces";
import type {
  AdminUserRecord,
  ApplicantVerificationChallenge,
  AuthSessionRecord,
  SecureDocumentStoredObject,
  SecurityAuditEventRecord,
} from "@/types/security";

/**
 * Isolated in-memory security repositories for Phase 3 automated testing and
 * single-process local development simulation.
 *
 * IMPORTANT:
 * - Never treat this adapter as suitable for multi-instance production deployment.
 * - Durable Oracle-backed accounts, sessions, and tamper-evident audit storage belong to Phase 4.
 */
export function createInMemorySecurityRepositories(): ISecurityRepositories {
  const usersById = new Map<string, AdminUserRecord>();
  const userIdByUsername = new Map<string, string>();
  const sessionsById = new Map<string, AuthSessionRecord>();
  const sessionIdByDigest = new Map<string, string>();
  const auditEvents: SecurityAuditEventRecord[] = [];
  const challengesById = new Map<string, ApplicantVerificationChallenge>();
  const docObjects = new Map<
    string,
    { metadata: SecureDocumentStoredObject; bytes: Uint8Array }
  >();

  const users: IAdminUserRepository = {
    async findByUsername(username: string) {
      const id = userIdByUsername.get(username.trim().toLowerCase());
      if (!id) return null;
      const u = usersById.get(id);
      return u ? structuredClone(u) : null;
    },
    async findById(userId: string) {
      const u = usersById.get(userId);
      return u ? structuredClone(u) : null;
    },
    async save(user: AdminUserRecord) {
      const copy = structuredClone(user);
      usersById.set(copy.userId, copy);
      userIdByUsername.set(copy.username.trim().toLowerCase(), copy.userId);
      return structuredClone(copy);
    },
  };

  const sessions: ISessionRepository = {
    async insert(session: AuthSessionRecord) {
      const copy = structuredClone(session);
      sessionsById.set(copy.sessionId, copy);
      sessionIdByDigest.set(copy.tokenDigestSha256, copy.sessionId);
      return structuredClone(copy);
    },
    async findByTokenDigest(tokenDigestSha256: string) {
      const id = sessionIdByDigest.get(tokenDigestSha256);
      if (!id) return null;
      const s = sessionsById.get(id);
      return s ? structuredClone(s) : null;
    },
    async listActiveByUserId(userId: string) {
      return [...sessionsById.values()]
        .filter((s) => s.userId === userId && s.revokedAtIso === null)
        .map((s) => structuredClone(s));
    },
    async update(session: AuthSessionRecord) {
      const copy = structuredClone(session);
      sessionsById.set(copy.sessionId, copy);
      sessionIdByDigest.set(copy.tokenDigestSha256, copy.sessionId);
      return structuredClone(copy);
    },
    async revokeAllForUser(
      userId: string,
      reason: string,
      revokedAtIso: string
    ) {
      let count = 0;
      for (const session of sessionsById.values()) {
        if (session.userId === userId && session.revokedAtIso === null) {
          session.revokedAtIso = revokedAtIso;
          session.revokeReason = reason;
          count += 1;
        }
      }
      return count;
    },
  };

  const securityAudit: ISecurityAuditRepository = {
    async append(event: SecurityAuditEventRecord) {
      const copy = structuredClone(event);
      auditEvents.push(copy);
      return structuredClone(copy);
    },
    async listAll() {
      return structuredClone(auditEvents);
    },
  };

  const verificationChallenges: IApplicantVerificationChallengeRepository = {
    async save(challenge: ApplicantVerificationChallenge) {
      const copy = structuredClone(challenge);
      challengesById.set(copy.challengeId, copy);
      return structuredClone(copy);
    },
    async findById(challengeId: string) {
      const c = challengesById.get(challengeId);
      return c ? structuredClone(c) : null;
    },
    async update(challenge: ApplicantVerificationChallenge) {
      const copy = structuredClone(challenge);
      challengesById.set(copy.challengeId, copy);
      return structuredClone(copy);
    },
  };

  const documentStorage: IPrivateDocumentStorageAdapter = {
    async putObject(record: SecureDocumentStoredObject, bytes: Uint8Array) {
      docObjects.set(record.storageId, {
        metadata: structuredClone(record),
        bytes: new Uint8Array(bytes),
      });
      return structuredClone(record);
    },
    async getObject(storageId: string) {
      const item = docObjects.get(storageId);
      if (!item) return null;
      return {
        metadata: structuredClone(item.metadata),
        bytes: new Uint8Array(item.bytes),
      };
    },
  };

  return {
    isSyntheticAdapter: true,
    users,
    sessions,
    securityAudit,
    verificationChallenges,
    documentStorage,
  };
}
