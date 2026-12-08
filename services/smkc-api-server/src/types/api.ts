export type ApplicationStatusCode =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "ACCEPTED"
  | "REJECTED";

export type VerificationStatusCode =
  | "PENDING"
  | "VERIFIED"
  | "DISCREPANCY"
  | "NOT_APPLICABLE";

export type ProposedRoleCode =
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

export interface ProgrammeRow {
  programmeCode: string;
  departmentCode: string;
  slug: string;
  programmeType: string;
  nameMr: string;
  nameEn: string;
  registrationOpen: boolean;
  registrationStatus: string;
  isActive: boolean;
}

export interface CourseRow {
  courseId: number;
  courseCode: string;
  programmeCode: string;
  srNo: number;
  slug: string;
  courseName: string;
  courseLabelMr: string;
  durationOriginal: string;
  durationDays: number;
  durationMr: string;
  durationEn: string;
  listedSeatCapacity: number;
  isActive: boolean;
}

export interface CourseCriterionRow {
  criterionId: string;
  courseId: number;
  displayOrder: number;
  entryType: "criterion" | "note";
  requirementClass: "required_aavashyak" | "expected_apekshit" | "desirable_statement";
  marathiKeyword: string | null;
  rawLineMr: string;
  criterionTextMr: string;
  criterionTextEn: string | null;
  enReviewStatus: "pending_review" | "approved";
}

export interface DocumentRequirementRow {
  docRequirementId: string;
  courseId: number;
  documentCode: string;
  category: "identity_age" | "education" | "residence" | "other";
  requirementStatus: "proposed_mandatory" | "optional" | "conditional" | "pending_confirmation";
  titleMr: string;
  titleEn: string;
  descriptionMr: string;
  descriptionEn: string;
  displayOrder: number;
}

export interface CourseCapacityRow {
  courseId: number;
  programmeCode: string;
  listedSeatCapacity: number;
  approvedApplicationLimit: number;
  limitApprovalStatus: string;
  receivedCount: number;
  acceptedCount: number;
  rejectedCount: number;
  pendingScrutinyCount: number;
  isPermanentlyClosed: boolean;
  closedAtIso: string | null;
}

export interface ApplicationRecord {
  applicationId: number;
  applicationNumber: string;
  programmeCode: string;
  courseId: number;
  statusCode: ApplicationStatusCode;
  isSynthetic: boolean;
  submittedAtIso: string;
  decisionAtIso: string | null;
  rejectionReasonMr: string | null;
  rejectionReasonEn: string | null;
}

export interface ApplicantRecord {
  applicantId: number;
  applicationId: number;
  fullName: string;
  genderCode: string;
  dateOfBirthIso: string;
  calculatedAgeAtSubmit: number;
  mobileNumber: string;
  emailAddress: string | null;
  highestEducationCode: string;
  addressLine: string;
  claimedCityCode: string;
  pinCode: string;
  residenceProofType: string;
}

export interface ApplicationDocumentRecord {
  appDocumentId: number;
  applicationId: number;
  docRequirementId: string;
  storageObjectId: string;
  normalizedFilename: string;
  detectedContentType: string;
  fileSizeBytes: number;
  sha256Digest: string;
  scanStatus: "UNSCANNED" | "CLEAN" | "QUARANTINED" | "SCANNER_UNAVAILABLE";
  isApplicable: boolean;
  uploadedAtIso: string;
}

export interface AdminUserRecord {
  userId: number;
  username: string;
  displayNameMr: string;
  displayNameEn: string;
  accountStatus: "ACTIVE" | "DISABLED" | "LOCKED_TEMP" | "PASSWORD_RESET_REQUIRED";
  departmentCode: string;
  passwordHash: string;
  permissionVersion: number;
  isSynthetic: boolean;
  roles: readonly ProposedRoleCode[];
  effectivePermissions: readonly AdminPermission[];
  allowedProgrammeCodes: readonly string[];
}

export interface AuthSessionRecord {
  sessionId: string;
  tokenDigestSha256: string;
  csrfToken: string;
  userId: number;
  permissionVersion: number;
  providerType: string;
  idleExpiresAtIso: string;
  absoluteExpiresAtIso: string;
  revokedAtIso: string | null;
  revokeReason: string | null;
}
