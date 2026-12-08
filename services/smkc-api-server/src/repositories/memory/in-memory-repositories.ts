import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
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
} from "../../types/api.ts";
import type {
  ApplicationAuditInput,
  DecisionRow,
  DocumentMetadataInput,
  EligibilityResponseInput,
  IApiRepositories,
  ITxContext,
  IdempotencyEntry,
  SecurityAuditInput,
  StatusHistoryRow,
  VerificationChallengeRow,
  VerificationItemRow,
} from "../interfaces.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORTAL_CATALOG_PATH = path.resolve(
  __dirname,
  "../../../../../src/config/courses.generated.json"
);

interface RawCatalogCourse {
  courseCode: string;
  programmeCode: string;
  srNo: number;
  slug: string;
  courseName: string;
  durationOriginal: string;
  durationDays: number;
  seatCapacity: number;
  applicationLimit: number;
  criteria: Array<{
    order: number;
    entryType: "criterion" | "note";
    rawLineMr: string;
    textMr: string;
    marathiKeyword: string | null;
    requirementClassification: CourseCriterionRow["requirementClass"];
  }>;
}

interface MemoryState {
  programmes: Map<string, ProgrammeRow>;
  coursesById: Map<number, CourseRow>;
  courseIdBySlug: Map<string, number>;
  criteriaByCourseId: Map<number, CourseCriterionRow[]>;
  docReqsByCourseId: Map<number, DocumentRequirementRow[]>;
  capacitiesByCourseId: Map<number, CourseCapacityRow>;
  idempotencyByKey: Map<string, IdempotencyEntry>;
  appSeq: number;
  refSeq: number;
  histSeq: number;
  decisionSeq: number;
  applicationsById: Map<number, ApplicationRecord>;
  appIdByNumber: Map<string, number>;
  applicantsByAppId: Map<number, ApplicantRecord>;
  eligVerifByAppId: Map<number, VerificationItemRow[]>;
  docVerifByAppId: Map<number, VerificationItemRow[]>;
  docsByAppId: Map<number, ApplicationDocumentRecord[]>;
  statusHistByAppId: Map<number, StatusHistoryRow[]>;
  decisionsByAppId: Map<number, DecisionRow>;
  usersById: Map<number, AdminUserRecord>;
  sessionsByDigest: Map<string, AuthSessionRecord>;
  loginAttempts: Array<{
    username: string;
    clientBucketKey: string;
    wasSuccess: boolean;
    failureReasonCode: string | null;
  }>;
  challengesById: Map<string, VerificationChallengeRow>;
  appAudits: ApplicationAuditInput[];
  secAudits: SecurityAuditInput[];
}

export interface InMemoryTestOptions {
  registrationOpen?: boolean;
  testLimitBySlug?: Record<string, number>;
  onBeforeStep?: (stepName: string) => void;
}

/**
 * Isolated in-memory synthetic repository adapter for automated API testing when
 * a Dev/Test Oracle 12c instance is unavailable. Never used in production.
 */
export class InMemoryApiRepositories implements IApiRepositories {
  readonly adapterType = "in_memory_synthetic_test" as const;
  private state: MemoryState;
  private txQueue: Promise<void> = Promise.resolve();
  private txCounter = 0;
  private readonly onBeforeStep?: (stepName: string) => void;

  constructor(options: InMemoryTestOptions = {}) {
    this.onBeforeStep = options.onBeforeStep;
    const rawCatalog = JSON.parse(
      fs.readFileSync(PORTAL_CATALOG_PATH, "utf8")
    ) as { courses: RawCatalogCourse[] };

    const programmes = new Map<string, ProgrammeRow>([
      [
        "SMKC-WCD-SKILL-2026",
        {
          programmeCode: "SMKC-WCD-SKILL-2026",
          departmentCode: "WCD",
          slug: "womens-skill-training",
          programmeType: "skill_training",
          nameMr: "महिला कौशल्य प्रशिक्षण कार्यक्रम",
          nameEn: "Women's Skill Training Programme",
          registrationOpen: options.registrationOpen ?? false,
          registrationStatus: options.registrationOpen
            ? "OPEN_SYNTHETIC_TEST"
            : "NOT_YET_OPEN",
          isActive: true,
        },
      ],
    ]);

    const coursesById = new Map<number, CourseRow>();
    const courseIdBySlug = new Map<string, number>();
    const criteriaByCourseId = new Map<number, CourseCriterionRow[]>();
    const docReqsByCourseId = new Map<number, DocumentRequirementRow[]>();
    const capacitiesByCourseId = new Map<number, CourseCapacityRow>();

    for (const c of rawCatalog.courses) {
      coursesById.set(c.srNo, {
        courseId: c.srNo,
        courseCode: c.courseCode,
        programmeCode: c.programmeCode,
        srNo: c.srNo,
        slug: c.slug,
        courseName: c.courseName,
        courseLabelMr: c.courseName,
        durationOriginal: c.durationOriginal,
        durationDays: c.durationDays,
        durationMr: c.durationOriginal,
        durationEn: `${c.durationDays} Days`,
        listedSeatCapacity: c.seatCapacity,
        isActive: true,
      });
      courseIdBySlug.set(c.slug, c.srNo);
      criteriaByCourseId.set(
        c.srNo,
        c.criteria.map((cr) => ({
          criterionId: `${c.courseCode}-crit-${cr.order}`,
          courseId: c.srNo,
          displayOrder: cr.order,
          entryType: cr.entryType,
          requirementClass: cr.requirementClassification,
          marathiKeyword: cr.marathiKeyword,
          rawLineMr: cr.rawLineMr,
          criterionTextMr: cr.textMr,
          criterionTextEn: null,
          enReviewStatus: "pending_review",
        }))
      );
      docReqsByCourseId.set(c.srNo, [
        {
          docRequirementId: `${c.courseCode}-doc-identity`,
          courseId: c.srNo,
          documentCode: "identity_proof",
          category: "identity_age",
          requirementStatus: "proposed_mandatory",
          titleMr: "ओळखपत्र",
          titleEn: "Identity Proof",
          descriptionMr: "ओळखपत्र",
          descriptionEn: "Identity Proof",
          displayOrder: 1,
        },
        {
          docRequirementId: `${c.courseCode}-doc-residence`,
          courseId: c.srNo,
          documentCode: "residence_proof",
          category: "residence",
          requirementStatus: "conditional",
          titleMr: "रहिवासी पुरावा",
          titleEn: "Residence Proof",
          descriptionMr: "रहिवासी पुरावा",
          descriptionEn: "Residence Proof",
          displayOrder: 2,
        },
      ]);

      const limit =
        options.testLimitBySlug?.[c.slug] ?? c.applicationLimit;
      capacitiesByCourseId.set(c.srNo, {
        courseId: c.srNo,
        programmeCode: c.programmeCode,
        listedSeatCapacity: c.seatCapacity,
        approvedApplicationLimit: limit,
        limitApprovalStatus:
          options.testLimitBySlug?.[c.slug] !== undefined
            ? "synthetic_test_equivalent"
            : "pending_departmental_decision",
        receivedCount: 0,
        acceptedCount: 0,
        rejectedCount: 0,
        pendingScrutinyCount: 0,
        isPermanentlyClosed: limit <= 0,
        closedAtIso: limit <= 0 ? new Date().toISOString() : null,
      });
    }

    this.state = {
      programmes,
      coursesById,
      courseIdBySlug,
      criteriaByCourseId,
      docReqsByCourseId,
      capacitiesByCourseId,
      idempotencyByKey: new Map(),
      appSeq: 0,
      refSeq: 0,
      histSeq: 0,
      decisionSeq: 0,
      applicationsById: new Map(),
      appIdByNumber: new Map(),
      applicantsByAppId: new Map(),
      eligVerifByAppId: new Map(),
      docVerifByAppId: new Map(),
      docsByAppId: new Map(),
      statusHistByAppId: new Map(),
      decisionsByAppId: new Map(),
      usersById: new Map(),
      sessionsByDigest: new Map(),
      loginAttempts: [],
      challengesById: new Map(),
      appAudits: [],
      secAudits: [],
    };
  }

  async seedAdminUser(user: AdminUserRecord): Promise<void> {
    this.state.usersById.set(user.userId, structuredClone(user));
  }

  getAuditLogs() {
    return {
      appAudits: structuredClone(this.state.appAudits),
      secAudits: structuredClone(this.state.secAudits),
    };
  }

  async runInTransaction<T>(fn: (tx: ITxContext) => Promise<T>): Promise<T> {
    const prev = this.txQueue;
    let release!: () => void;
    this.txQueue = new Promise<void>((resolve) => {
      release = resolve;
    });
    await prev;

    const snapshot = structuredClone(this.state);
    this.txCounter += 1;
    const tx: ITxContext = { txId: `mem-tx-${this.txCounter}` };

    try {
      return await fn(tx);
    } catch (err) {
      this.state = snapshot;
      throw err;
    } finally {
      release();
    }
  }

  async listProgrammes() {
    return structuredClone([...this.state.programmes.values()]);
  }

  async findProgrammeByCode(code: string) {
    const p = this.state.programmes.get(code);
    return p ? structuredClone(p) : null;
  }

  async listCoursesByProgramme(programmeCode: string) {
    return [...this.state.coursesById.values()]
      .filter((c) => c.programmeCode === programmeCode)
      .sort((a, b) => a.srNo - b.srNo)
      .map((c) => structuredClone(c));
  }

  async findCourseBySlug(slug: string) {
    const id = this.state.courseIdBySlug.get(slug);
    if (!id) return null;
    const c = this.state.coursesById.get(id);
    return c ? structuredClone(c) : null;
  }

  async listCourseCriteria(courseId: number) {
    return structuredClone(this.state.criteriaByCourseId.get(courseId) ?? []);
  }

  async listDocumentRequirements(courseId: number) {
    return structuredClone(this.state.docReqsByCourseId.get(courseId) ?? []);
  }

  async getCourseCapacity(courseId: number) {
    const c = this.state.capacitiesByCourseId.get(courseId);
    return c ? structuredClone(c) : null;
  }

  async lockCourseCapacityForUpdate(courseId: number) {
    return this.getCourseCapacity(courseId);
  }

  async saveCourseCapacity(cap: CourseCapacityRow) {
    this.onBeforeStep?.("capacity.save");
    this.state.capacitiesByCourseId.set(cap.courseId, structuredClone(cap));
  }

  async findIdempotency(key: string) {
    const e = this.state.idempotencyByKey.get(key);
    return e ? structuredClone(e) : null;
  }

  async insertIdempotency(entry: IdempotencyEntry) {
    this.onBeforeStep?.("idempotency.insert");
    this.state.idempotencyByKey.set(entry.idempotencyKey, structuredClone(entry));
  }

  async allocateApplicationId() {
    this.state.appSeq += 1;
    return this.state.appSeq;
  }

  async allocateSyntheticRefSequence() {
    this.state.refSeq += 1;
    return this.state.refSeq;
  }

  async insertApplicationBundle(input: {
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
  }) {
    this.onBeforeStep?.("application.insert");
    const nowIso = new Date().toISOString();
    const app: ApplicationRecord = {
      applicationId: input.applicationId,
      applicationNumber: input.applicationNumber,
      programmeCode: input.programmeCode,
      courseId: input.courseId,
      statusCode: "SUBMITTED",
      isSynthetic: input.isSynthetic,
      submittedAtIso: nowIso,
      decisionAtIso: null,
      rejectionReasonMr: null,
      rejectionReasonEn: null,
    };
    this.state.applicationsById.set(app.applicationId, app);
    this.state.appIdByNumber.set(app.applicationNumber, app.applicationId);
    this.state.applicantsByAppId.set(app.applicationId, {
      applicantId: app.applicationId,
      applicationId: app.applicationId,
      ...structuredClone(input.applicant),
    });
    this.state.eligVerifByAppId.set(
      app.applicationId,
      structuredClone([...input.criterionVerifications])
    );
    this.state.docVerifByAppId.set(
      app.applicationId,
      structuredClone([...input.documentVerifications])
    );
    this.state.docsByAppId.set(
      app.applicationId,
      input.documents.map((d, idx) => ({
        appDocumentId: idx + 1,
        applicationId: app.applicationId,
        docRequirementId: d.docRequirementId,
        storageObjectId: d.storageObjectId,
        normalizedFilename: d.normalizedFilename,
        detectedContentType: d.detectedContentType,
        fileSizeBytes: d.fileSizeBytes,
        sha256Digest: d.sha256Digest,
        scanStatus: d.scanStatus,
        isApplicable: d.isApplicable,
        uploadedAtIso: nowIso,
      }))
    );
    await this.appendStatusHistory({
      applicationId: app.applicationId,
      previousStatus: null,
      newStatus: "SUBMITTED",
      actorId: input.actorId,
      reasonMr: null,
      reasonEn: null,
    });
    return structuredClone(app);
  }

  async findApplicationByNumber(applicationNumber: string) {
    const id = this.state.appIdByNumber.get(applicationNumber);
    if (!id) return null;
    const app = this.state.applicationsById.get(id);
    return app ? structuredClone(app) : null;
  }

  async lockApplicationForUpdate(applicationNumber: string) {
    return this.findApplicationByNumber(applicationNumber);
  }

  async findApplicantByApplicationId(applicationId: number) {
    const ap = this.state.applicantsByAppId.get(applicationId);
    return ap ? structuredClone(ap) : null;
  }

  async listApplications(filter: {
    programmeCode: string;
    statusCode?: ApplicationStatusCode;
    courseSlug?: string;
  }) {
    const rows: Array<
      ApplicationRecord & {
        courseSlug: string;
        courseName: string;
        applicantName: string;
      }
    > = [];
    for (const app of this.state.applicationsById.values()) {
      if (app.programmeCode !== filter.programmeCode) continue;
      if (filter.statusCode && app.statusCode !== filter.statusCode) continue;
      const course = this.state.coursesById.get(app.courseId)!;
      if (filter.courseSlug && course.slug !== filter.courseSlug) continue;
      const applicant = this.state.applicantsByAppId.get(app.applicationId);
      rows.push({
        ...structuredClone(app),
        courseSlug: course.slug,
        courseName: course.courseName,
        applicantName: applicant?.fullName ?? "",
      });
    }
    return rows;
  }

  async updateApplicationStatus(
    applicationId: number,
    statusCode: ApplicationStatusCode,
    rejectionReason: string | null
  ) {
    const app = this.state.applicationsById.get(applicationId);
    if (!app) return;
    app.statusCode = statusCode;
    if (statusCode === "ACCEPTED" || statusCode === "REJECTED") {
      app.decisionAtIso = new Date().toISOString();
    }
    app.rejectionReasonMr = rejectionReason;
    app.rejectionReasonEn = rejectionReason;
  }

  async appendStatusHistory(input: {
    applicationId: number;
    previousStatus: ApplicationStatusCode | null;
    newStatus: ApplicationStatusCode;
    actorId: string;
    reasonMr: string | null;
    reasonEn: string | null;
  }) {
    this.state.histSeq += 1;
    const list = this.state.statusHistByAppId.get(input.applicationId) ?? [];
    list.push({
      historyId: this.state.histSeq,
      ...input,
      occurredAtIso: new Date().toISOString(),
    });
    this.state.statusHistByAppId.set(input.applicationId, list);
  }

  async listStatusHistory(applicationId: number) {
    return structuredClone(this.state.statusHistByAppId.get(applicationId) ?? []);
  }

  async listApplicationDocuments(applicationId: number) {
    return structuredClone(this.state.docsByAppId.get(applicationId) ?? []);
  }

  async listEligibilityVerifications(applicationId: number) {
    return structuredClone(this.state.eligVerifByAppId.get(applicationId) ?? []);
  }

  async updateEligibilityVerification(
    applicationId: number,
    criterionId: string,
    status: VerificationStatusCode,
    remarks: string
  ) {
    const list = this.state.eligVerifByAppId.get(applicationId) ?? [];
    for (const item of list) {
      if (item.itemId === criterionId) {
        item.verificationStatus = status;
        item.remarks = remarks;
      }
    }
  }

  async listDocumentVerifications(applicationId: number) {
    return structuredClone(this.state.docVerifByAppId.get(applicationId) ?? []);
  }

  async updateDocumentVerification(
    applicationId: number,
    docRequirementId: string,
    status: VerificationStatusCode,
    remarks: string
  ) {
    const list = this.state.docVerifByAppId.get(applicationId) ?? [];
    for (const item of list) {
      if (item.itemId === docRequirementId) {
        item.verificationStatus = status;
        item.remarks = remarks;
      }
    }
  }

  async insertDecision(input: Omit<DecisionRow, "decisionId" | "decidedAtIso">) {
    this.state.decisionSeq += 1;
    const row: DecisionRow = {
      decisionId: this.state.decisionSeq,
      ...input,
      decidedAtIso: new Date().toISOString(),
    };
    this.state.decisionsByAppId.set(input.applicationId, row);
    return structuredClone(row);
  }

  async findDecisionByApplicationId(applicationId: number) {
    const d = this.state.decisionsByAppId.get(applicationId);
    return d ? structuredClone(d) : null;
  }

  async findAdminUserByUsername(username: string) {
    const lower = username.trim().toLowerCase();
    for (const u of this.state.usersById.values()) {
      if (u.username.toLowerCase() === lower) return structuredClone(u);
    }
    return null;
  }

  async findAdminUserById(userId: number) {
    const u = this.state.usersById.get(userId);
    return u ? structuredClone(u) : null;
  }

  async insertSession(session: AuthSessionRecord) {
    this.state.sessionsByDigest.set(
      session.tokenDigestSha256,
      structuredClone(session)
    );
  }

  async findSessionByTokenDigest(digest: string) {
    const s = this.state.sessionsByDigest.get(digest);
    return s ? structuredClone(s) : null;
  }

  async listActiveSessionsByUserId(userId: number) {
    return [...this.state.sessionsByDigest.values()]
      .filter((s) => s.userId === userId && s.revokedAtIso === null)
      .map((s) => structuredClone(s));
  }

  async updateSession(session: AuthSessionRecord) {
    this.state.sessionsByDigest.set(
      session.tokenDigestSha256,
      structuredClone(session)
    );
  }

  async recordLoginAttempt(input: {
    username: string;
    clientBucketKey: string;
    wasSuccess: boolean;
    failureReasonCode: string | null;
  }) {
    this.state.loginAttempts.push(structuredClone(input));
  }

  async saveVerificationChallenge(challenge: VerificationChallengeRow) {
    this.state.challengesById.set(
      challenge.challengeId,
      structuredClone(challenge)
    );
  }

  async findVerificationChallenge(challengeId: string) {
    const c = this.state.challengesById.get(challengeId);
    return c ? structuredClone(c) : null;
  }

  async updateVerificationChallenge(challenge: VerificationChallengeRow) {
    this.state.challengesById.set(
      challenge.challengeId,
      structuredClone(challenge)
    );
  }

  async appendApplicationAudit(event: ApplicationAuditInput) {
    this.onBeforeStep?.("audit.append");
    this.state.appAudits.push(structuredClone(event));
  }

  async appendSecurityAudit(event: SecurityAuditInput) {
    this.state.secAudits.push(structuredClone(event));
  }

  async getCourseReportingRows(programmeCode: string) {
    const courses = await this.listCoursesByProgramme(programmeCode);
    const apps = await this.listApplications({ programmeCode });
    return courses.map((c) => {
      const cap = this.state.capacitiesByCourseId.get(c.courseId)!;
      const courseApps = apps.filter((a) => a.courseId === c.courseId);
      return {
        srNo: c.srNo,
        courseCode: c.courseCode,
        slug: c.slug,
        courseName: c.courseName,
        listedSeatCapacity: c.listedSeatCapacity,
        approvedApplicationLimit: cap.approvedApplicationLimit,
        receivedCount: cap.receivedCount,
        submittedCount: courseApps.filter((a) => a.statusCode === "SUBMITTED")
          .length,
        underReviewCount: courseApps.filter(
          (a) => a.statusCode === "UNDER_REVIEW"
        ).length,
        acceptedCount: cap.acceptedCount,
        rejectedCount: cap.rejectedCount,
        pendingScrutinyCount: cap.pendingScrutinyCount,
        isPermanentlyClosed: cap.isPermanentlyClosed,
      };
    });
  }
}
