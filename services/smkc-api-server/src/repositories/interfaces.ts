import type {
  AdminUserRecord,
  ApplicantRecord,
  ApplicationDocumentRecord,
  ApplicationRecord,
  ApplicationStatusCode,
  AuthSessionRecord,
  CourseCapacityRow,
  CourseCriterionRow,
  CourseRow,
  DocumentRequirementRow,
  ProgrammeRow,
  VerificationStatusCode,
} from "../types/api.ts";

export interface ITxContext {
  readonly txId: string;
}

export interface IdempotencyEntry {
  idempotencyKey: string;
  programmeCode: string;
  courseId: number;
  payloadSha256: string;
  applicationId: number;
  applicationNumber: string;
}

export interface EligibilityResponseInput {
  criterionId: string;
  displayOrder: number;
  answerCode: "yes" | "no" | "acknowledged" | "not_applicable";
  selectedEducationCode?: string | null;
}

export interface DocumentMetadataInput {
  docRequirementId: string;
  storageObjectId: string;
  normalizedFilename: string;
  detectedContentType: string;
  fileSizeBytes: number;
  sha256Digest: string;
  scanStatus: "UNSCANNED" | "CLEAN" | "QUARANTINED" | "SCANNER_UNAVAILABLE";
  isApplicable: boolean;
}

export interface StatusHistoryRow {
  historyId: number;
  applicationId: number;
  previousStatus: ApplicationStatusCode | null;
  newStatus: ApplicationStatusCode;
  actorId: string;
  reasonMr: string | null;
  reasonEn: string | null;
  occurredAtIso: string;
}

export interface VerificationItemRow {
  itemId: string;
  verificationStatus: VerificationStatusCode;
  remarks: string;
}

export interface DecisionRow {
  decisionId: number;
  applicationId: number;
  decisionCode: "ACCEPTED" | "REJECTED";
  rejectionReasonMr: string | null;
  rejectionReasonEn: string | null;
  decidedByUserId: number;
  decidedAtIso: string;
  receivedCountAtDecision: number;
}

export interface ApplicationAuditInput {
  entityType: string;
  entityId: string;
  actionType: string;
  previousState: string | null;
  newState: string;
  actorId: string;
  correlationId: string;
  remarks?: string | null;
}

export interface SecurityAuditInput {
  eventType: string;
  actorId: string;
  userId?: number | null;
  sessionId?: string | null;
  resourceType?: string | null;
  resourceId?: string | null;
  permissionChecked?: string | null;
  outcome: "ALLOWED" | "DENIED" | "INFO";
  reasonCode?: string | null;
}

export interface VerificationChallengeRow {
  challengeId: string;
  applicationNumber: string;
  channelCode: string;
  otpDigestSha256: string;
  expiresAtMs: number;
  attemptsRemaining: number;
  isConsumed: boolean;
}

export interface IApiRepositories {
  readonly adapterType: "oracle12c" | "in_memory_synthetic_test";
  runInTransaction<T>(fn: (tx: ITxContext) => Promise<T>): Promise<T>;

  // Master data
  listProgrammes(): Promise<ProgrammeRow[]>;
  findProgrammeByCode(programmeCode: string): Promise<ProgrammeRow | null>;
  listCoursesByProgramme(programmeCode: string): Promise<CourseRow[]>;
  findCourseBySlug(slug: string): Promise<CourseRow | null>;
  listCourseCriteria(courseId: number): Promise<CourseCriterionRow[]>;
  listDocumentRequirements(courseId: number): Promise<DocumentRequirementRow[]>;

  // Capacity & Idempotency
  getCourseCapacity(courseId: number, tx?: ITxContext): Promise<CourseCapacityRow | null>;
  lockCourseCapacityForUpdate(courseId: number, tx: ITxContext): Promise<CourseCapacityRow | null>;
  saveCourseCapacity(cap: CourseCapacityRow, tx: ITxContext): Promise<void>;
  findIdempotency(key: string, tx?: ITxContext): Promise<IdempotencyEntry | null>;
  insertIdempotency(entry: IdempotencyEntry, tx: ITxContext): Promise<void>;

  // Application & children
  allocateApplicationId(tx: ITxContext): Promise<number>;
  allocateSyntheticRefSequence(tx: ITxContext): Promise<number>;
  insertApplicationBundle(
    input: {
      applicationId: number;
      applicationNumber: string;
      programmeCode: string;
      courseId: number;
      isSynthetic: boolean;
      applicant: Omit<ApplicantRecord, "applicantId" | "applicationId">;
      eligibilityResponses: readonly EligibilityResponseInput[];
      documents: readonly DocumentMetadataInput[];
      criterionVerifications: readonly VerificationItemRow[];
      documentVerifications: readonly VerificationItemRow[];
      actorId: string;
    },
    tx: ITxContext
  ): Promise<ApplicationRecord>;
  findApplicationByNumber(
    applicationNumber: string,
    tx?: ITxContext
  ): Promise<ApplicationRecord | null>;
  lockApplicationForUpdate(
    applicationNumber: string,
    tx: ITxContext
  ): Promise<ApplicationRecord | null>;
  findApplicantByApplicationId(applicationId: number): Promise<ApplicantRecord | null>;
  listApplications(filter: {
    programmeCode: string;
    statusCode?: ApplicationStatusCode;
    courseSlug?: string;
    sortBy?: "submitted_at" | "application_number" | "status_code";
    sortDir?: "asc" | "desc";
  }): Promise<Array<ApplicationRecord & { courseSlug: string; courseName: string; applicantName: string }>>;
  updateApplicationStatus(
    applicationId: number,
    statusCode: ApplicationStatusCode,
    rejectionReason: string | null,
    isFinalized: boolean,
    tx: ITxContext
  ): Promise<void>;
  appendStatusHistory(
    input: {
      applicationId: number;
      previousStatus: ApplicationStatusCode | null;
      newStatus: ApplicationStatusCode;
      actorId: string;
      reasonMr: string | null;
      reasonEn: string | null;
    },
    tx: ITxContext
  ): Promise<void>;
  listStatusHistory(applicationId: number): Promise<StatusHistoryRow[]>;
  listApplicationDocuments(applicationId: number): Promise<ApplicationDocumentRecord[]>;

  // Scrutiny & Decisions
  listEligibilityVerifications(applicationId: number, tx?: ITxContext): Promise<VerificationItemRow[]>;
  updateEligibilityVerification(
    applicationId: number,
    criterionId: string,
    status: VerificationStatusCode,
    remarks: string,
    userId: number,
    tx: ITxContext
  ): Promise<void>;
  listDocumentVerifications(applicationId: number, tx?: ITxContext): Promise<VerificationItemRow[]>;
  updateDocumentVerification(
    applicationId: number,
    docRequirementId: string,
    status: VerificationStatusCode,
    remarks: string,
    userId: number,
    tx: ITxContext
  ): Promise<void>;
  insertDecision(
    input: Omit<DecisionRow, "decisionId" | "decidedAtIso">,
    tx: ITxContext
  ): Promise<DecisionRow>;
  findDecisionByApplicationId(applicationId: number): Promise<DecisionRow | null>;

  // Security & Auth
  findAdminUserByUsername(username: string): Promise<AdminUserRecord | null>;
  findAdminUserById(userId: number): Promise<AdminUserRecord | null>;
  insertSession(session: AuthSessionRecord): Promise<void>;
  findSessionByTokenDigest(digest: string): Promise<AuthSessionRecord | null>;
  listActiveSessionsByUserId(userId: number): Promise<AuthSessionRecord[]>;
  updateSession(session: AuthSessionRecord): Promise<void>;
  recordLoginAttempt(input: {
    username: string;
    clientBucketKey: string;
    wasSuccess: boolean;
    failureReasonCode: string | null;
  }): Promise<void>;

  // Citizen Verification
  saveVerificationChallenge(challenge: VerificationChallengeRow): Promise<void>;
  findVerificationChallenge(challengeId: string): Promise<VerificationChallengeRow | null>;
  updateVerificationChallenge(challenge: VerificationChallengeRow): Promise<void>;

  // Audit & Reporting
  appendApplicationAudit(event: ApplicationAuditInput, tx?: ITxContext): Promise<void>;
  appendSecurityAudit(event: SecurityAuditInput): Promise<void>;
  getCourseReportingRows(programmeCode: string): Promise<Array<{
    srNo: number;
    courseCode: string;
    slug: string;
    courseName: string;
    listedSeatCapacity: number;
    approvedApplicationLimit: number;
    receivedCount: number;
    submittedCount: number;
    underReviewCount: number;
    acceptedCount: number;
    rejectedCount: number;
    pendingScrutinyCount: number;
    isPermanentlyClosed: boolean;
  }>>;
}
