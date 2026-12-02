import type {
  AdminUserRecord,
  ApplicantVerificationChallenge,
  AuthSessionRecord,
  DocumentScanStatus,
  SecureDocumentStoredObject,
  SecurityAuditEventRecord,
} from "@/types/security";

export interface IAdminUserRepository {
  findByUsername(username: string): Promise<AdminUserRecord | null>;
  findById(userId: string): Promise<AdminUserRecord | null>;
  save(user: AdminUserRecord): Promise<AdminUserRecord>;
}

export interface ISessionRepository {
  insert(session: AuthSessionRecord): Promise<AuthSessionRecord>;
  findByTokenDigest(tokenDigestSha256: string): Promise<AuthSessionRecord | null>;
  listActiveByUserId(userId: string): Promise<readonly AuthSessionRecord[]>;
  update(session: AuthSessionRecord): Promise<AuthSessionRecord>;
  revokeAllForUser(
    userId: string,
    reason: string,
    revokedAtIso: string
  ): Promise<number>;
}

export interface ISecurityAuditRepository {
  append(event: SecurityAuditEventRecord): Promise<SecurityAuditEventRecord>;
  listAll(): Promise<readonly SecurityAuditEventRecord[]>;
}

export interface IApplicantVerificationChallengeRepository {
  save(
    challenge: ApplicantVerificationChallenge
  ): Promise<ApplicantVerificationChallenge>;
  findById(challengeId: string): Promise<ApplicantVerificationChallenge | null>;
  update(
    challenge: ApplicantVerificationChallenge
  ): Promise<ApplicantVerificationChallenge>;
}

export interface IPrivateDocumentStorageAdapter {
  putObject(
    record: SecureDocumentStoredObject,
    bytes: Uint8Array
  ): Promise<SecureDocumentStoredObject>;
  getObject(
    storageId: string
  ): Promise<{ metadata: SecureDocumentStoredObject; bytes: Uint8Array } | null>;
}

export interface IMalwareScanner {
  scanBytes(
    bytes: Uint8Array,
    declaredContentType: string
  ): Promise<{ status: DocumentScanStatus; detail?: string }>;
}

export interface ISecurityRepositories {
  readonly isSyntheticAdapter: boolean;
  readonly users: IAdminUserRepository;
  readonly sessions: ISessionRepository;
  readonly securityAudit: ISecurityAuditRepository;
  readonly verificationChallenges: IApplicantVerificationChallengeRepository;
  readonly documentStorage: IPrivateDocumentStorageAdapter;
}
