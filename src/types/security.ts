import type { ActorContext } from "./backend";

export type AdminAccountStatus =
  | "ACTIVE"
  | "DISABLED"
  | "LOCKED_TEMP"
  | "PASSWORD_RESET_REQUIRED";

export type ProposedAdminRoleCode =
  | "SUPER_ADMIN"
  | "IT_ADMIN"
  | "DEPARTMENT_ADMIN"
  | "PROGRAMME_ADMIN"
  | "SCRUTINY_OFFICER"
  | "APPROVING_AUTHORITY"
  | "REPORT_VIEWER"
  | "AUDITOR";

export type AdminPermission =
  | "dashboard:view"
  | "programmes:view"
  | "programmes:manage"
  | "courses:view"
  | "courses:manage"
  | "applications:view"
  | "applications:view_applicant_details"
  | "applications:view_documents"
  | "scrutiny:start"
  | "scrutiny:verify_eligibility"
  | "scrutiny:verify_documents"
  | "applications:accept"
  | "applications:reject"
  | "reports:view"
  | "reports:export"
  | "users:manage"
  | "roles:assign"
  | "settings:manage"
  | "audit:view";

export type AuthenticationProviderType =
  | "SYNTHETIC_TEST_PROVIDER"
  | "SMKC_STANDALONE_PENDING"
  | "SMKC_ERP_SSO_PENDING";

export interface AdminUserRecord {
  userId: string;
  username: string;
  displayNameMr: string;
  displayNameEn: string;
  status: AdminAccountStatus;
  departmentCode: string;
  departmentNameMr: string;
  departmentNameEn: string;
  allowedProgrammeCodes: readonly string[];
  roles: readonly ProposedAdminRoleCode[];
  explicitPermissions: readonly AdminPermission[];
  permissionVersion: number;
  passwordHash: string;
  isSyntheticTestAccount: true;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface PublicAdminUserProfile {
  userId: string;
  username: string;
  displayNameMr: string;
  displayNameEn: string;
  status: AdminAccountStatus;
  departmentCode: string;
  departmentNameMr: string;
  departmentNameEn: string;
  allowedProgrammeCodes: readonly string[];
  roles: readonly ProposedAdminRoleCode[];
  effectivePermissions: readonly AdminPermission[];
  isSyntheticTestAccount: boolean;
}

export interface AuthSessionRecord {
  sessionId: string;
  tokenDigestSha256: string;
  csrfToken: string;
  userId: string;
  permissionVersion: number;
  providerType: AuthenticationProviderType;
  createdAtIso: string;
  lastSeenAtIso: string;
  idleExpiresAtIso: string;
  absoluteExpiresAtIso: string;
  revokedAtIso: string | null;
  revokeReason: string | null;
  isSyntheticTestSession: true;
}

export interface AuthenticatedAdminContext {
  session: AuthSessionRecord;
  user: PublicAdminUserProfile;
  actor: ActorContext;
}

export interface FailedLoginAttemptState {
  key: string;
  attemptCount: number;
  windowStartedAtMs: number;
  restrictedUntilMs: number | null;
}

export type SecurityAuditEventType =
  | "AUTH_LOGIN_SUCCESS"
  | "AUTH_LOGIN_FAILED"
  | "AUTH_RATE_LIMITED"
  | "SESSION_CREATED"
  | "SESSION_ROTATED"
  | "SESSION_EXPIRED"
  | "SESSION_LOGOUT"
  | "SESSION_REVOKED"
  | "ACCESS_DENIED"
  | "PERMISSION_FAILED"
  | "DOCUMENT_ACCESSED";

export interface SecurityAuditEventRecord {
  eventId: string;
  eventType: SecurityAuditEventType;
  actorId: string;
  userId: string | null;
  sessionId: string | null;
  resourceType: string | null;
  resourceId: string | null;
  permissionChecked: AdminPermission | null;
  outcome: "ALLOWED" | "DENIED" | "INFO";
  reasonCode: string | null;
  occurredAtIso: string;
}

export type DocumentScanStatus =
  | "UNSCANNED"
  | "CLEAN"
  | "QUARANTINED"
  | "SCANNER_UNAVAILABLE";

export interface SecureDocumentStoredObject {
  storageId: string;
  applicationId: string;
  documentRequirementId: string;
  normalizedFileName: string;
  detectedContentType: "application/pdf" | "image/jpeg" | "image/png";
  fileSizeBytes: number;
  sha256Digest: string;
  scanStatus: DocumentScanStatus;
  storedAtIso: string;
  isSynthetic: true;
}

export interface ApplicantVerificationChallenge {
  challengeId: string;
  applicationNumber: string;
  channel: "SYNTHETIC_OTP_TEST";
  otpDigestSha256: string;
  expiresAtMs: number;
  attemptsRemaining: number;
  consumed: boolean;
  createdAtIso: string;
}

export interface AuthenticationPolicyConfig {
  providerType: AuthenticationProviderType;
  isOfficialSmkcPolicy: false;
  allowSyntheticAuthInCurrentEnv: boolean;
  idleTimeoutSeconds: number;
  absoluteLifetimeSeconds: number;
  maxConcurrentSessions: number;
  maxFailedLoginAttempts: number;
  failedLoginWindowSeconds: number;
  temporaryRestrictionSeconds: number;
  revokeSessionsOnPasswordChange: boolean;
  revokeSessionsOnRoleChange: boolean;
  mfaRequirement: "pending_departmental_decision";
  cookieName: string;
  csrfCookieName: string;
}
