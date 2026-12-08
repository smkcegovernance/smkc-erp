import { randomUUID } from "node:crypto";
import type { BindParameters, Connection } from "oracledb";
import type { OraclePoolManager } from "../../db/oracle-pool.ts";
import { ApiError } from "../../lib/errors.ts";
import type {
  AdminPermission,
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
  ProposedRoleCode,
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

interface OracleTxContext extends ITxContext {
  readonly conn: Connection;
}

const SORT_COLUMN_ALLOWLIST: Record<string, string> = {
  submitted_at: "a.SUBMITTED_AT",
  application_number: "a.APPLICATION_NUMBER",
  status_code: "a.STATUS_CODE",
};

/**
 * Authoritative Oracle Database 12c repository implementation using parameterized
 * bind variables exclusively (`SELECT ... FOR UPDATE WAIT 5` for capacity/decision locks).
 */
export class OracleApiRepositories implements IApiRepositories {
  readonly adapterType = "oracle12c" as const;
  private readonly pool: OraclePoolManager;

  constructor(pool: OraclePoolManager) {
    this.pool = pool;
  }

  private getConn(tx?: ITxContext): Connection | null {
    return tx && "conn" in tx ? (tx as OracleTxContext).conn : null;
  }

  private async query<R>(
    sql: string,
    binds: BindParameters = {},
    tx?: ITxContext
  ): Promise<R[]> {
    const conn = this.getConn(tx);
    if (conn) {
      const res = await conn.execute<R>(sql, binds);
      return res.rows ?? [];
    }
    return this.pool.withConnection(async (c) => {
      const res = await c.execute<R>(sql, binds);
      return res.rows ?? [];
    });
  }

  private async exec(
    sql: string,
    binds: BindParameters,
    tx?: ITxContext
  ): Promise<void> {
    const conn = this.getConn(tx);
    if (conn) {
      await conn.execute(sql, binds);
      return;
    }
    await this.pool.withTransaction(async (c) => {
      await c.execute(sql, binds);
    });
  }

  async runInTransaction<T>(fn: (tx: ITxContext) => Promise<T>): Promise<T> {
    return this.pool.withTransaction(async (conn) => {
      const tx: OracleTxContext = { txId: `ora-${randomUUID()}`, conn };
      return fn(tx);
    });
  }

  async listProgrammes(): Promise<ProgrammeRow[]> {
    const rows = await this.query<{
      PROGRAMME_CODE: string;
      DEPARTMENT_CODE: string;
      SLUG: string;
      PROGRAMME_TYPE: string;
      NAME_MR: string;
      NAME_EN: string;
      REGISTRATION_OPEN: number;
      REGISTRATION_STATUS: string;
      IS_ACTIVE: number;
    }>(
      `SELECT PROGRAMME_CODE, DEPARTMENT_CODE, SLUG, PROGRAMME_TYPE, NAME_MR, NAME_EN,
              REGISTRATION_OPEN, REGISTRATION_STATUS, IS_ACTIVE
       FROM EP_PROGRAMMES
       WHERE IS_ACTIVE = 1
       ORDER BY PROGRAMME_CODE`
    );
    return rows.map((r) => ({
      programmeCode: r.PROGRAMME_CODE,
      departmentCode: r.DEPARTMENT_CODE,
      slug: r.SLUG,
      programmeType: r.PROGRAMME_TYPE,
      nameMr: r.NAME_MR,
      nameEn: r.NAME_EN,
      registrationOpen: r.REGISTRATION_OPEN === 1,
      registrationStatus: r.REGISTRATION_STATUS,
      isActive: r.IS_ACTIVE === 1,
    }));
  }

  async findProgrammeByCode(programmeCode: string): Promise<ProgrammeRow | null> {
    const rows = await this.query<{
      PROGRAMME_CODE: string;
      DEPARTMENT_CODE: string;
      SLUG: string;
      PROGRAMME_TYPE: string;
      NAME_MR: string;
      NAME_EN: string;
      REGISTRATION_OPEN: number;
      REGISTRATION_STATUS: string;
      IS_ACTIVE: number;
    }>(
      `SELECT PROGRAMME_CODE, DEPARTMENT_CODE, SLUG, PROGRAMME_TYPE, NAME_MR, NAME_EN,
              REGISTRATION_OPEN, REGISTRATION_STATUS, IS_ACTIVE
       FROM EP_PROGRAMMES
       WHERE PROGRAMME_CODE = :programmeCode`,
      { programmeCode }
    );
    const r = rows[0];
    if (!r) return null;
    return {
      programmeCode: r.PROGRAMME_CODE,
      departmentCode: r.DEPARTMENT_CODE,
      slug: r.SLUG,
      programmeType: r.PROGRAMME_TYPE,
      nameMr: r.NAME_MR,
      nameEn: r.NAME_EN,
      registrationOpen: r.REGISTRATION_OPEN === 1,
      registrationStatus: r.REGISTRATION_STATUS,
      isActive: r.IS_ACTIVE === 1,
    };
  }

  async listCoursesByProgramme(programmeCode: string): Promise<CourseRow[]> {
    const rows = await this.query<{
      COURSE_ID: number;
      COURSE_CODE: string;
      PROGRAMME_CODE: string;
      SR_NO: number;
      SLUG: string;
      COURSE_NAME: string;
      COURSE_LABEL_MR: string;
      DURATION_ORIGINAL: string;
      DURATION_DAYS: number;
      DURATION_MR: string;
      DURATION_EN: string;
      LISTED_SEAT_CAPACITY: number;
      IS_ACTIVE: number;
    }>(
      `SELECT COURSE_ID, COURSE_CODE, PROGRAMME_CODE, SR_NO, SLUG, COURSE_NAME, COURSE_LABEL_MR,
              DURATION_ORIGINAL, DURATION_DAYS, DURATION_MR, DURATION_EN, LISTED_SEAT_CAPACITY, IS_ACTIVE
       FROM EP_COURSES
       WHERE PROGRAMME_CODE = :programmeCode AND IS_ACTIVE = 1
       ORDER BY SR_NO ASC`,
      { programmeCode }
    );
    return rows.map((r) => ({
      courseId: r.COURSE_ID,
      courseCode: r.COURSE_CODE,
      programmeCode: r.PROGRAMME_CODE,
      srNo: r.SR_NO,
      slug: r.SLUG,
      courseName: r.COURSE_NAME,
      courseLabelMr: r.COURSE_LABEL_MR,
      durationOriginal: r.DURATION_ORIGINAL,
      durationDays: r.DURATION_DAYS,
      durationMr: r.DURATION_MR,
      durationEn: r.DURATION_EN,
      listedSeatCapacity: r.LISTED_SEAT_CAPACITY,
      isActive: r.IS_ACTIVE === 1,
    }));
  }

  async findCourseBySlug(slug: string): Promise<CourseRow | null> {
    const rows = await this.query<{
      COURSE_ID: number;
      COURSE_CODE: string;
      PROGRAMME_CODE: string;
      SR_NO: number;
      SLUG: string;
      COURSE_NAME: string;
      COURSE_LABEL_MR: string;
      DURATION_ORIGINAL: string;
      DURATION_DAYS: number;
      DURATION_MR: string;
      DURATION_EN: string;
      LISTED_SEAT_CAPACITY: number;
      IS_ACTIVE: number;
    }>(
      `SELECT COURSE_ID, COURSE_CODE, PROGRAMME_CODE, SR_NO, SLUG, COURSE_NAME, COURSE_LABEL_MR,
              DURATION_ORIGINAL, DURATION_DAYS, DURATION_MR, DURATION_EN, LISTED_SEAT_CAPACITY, IS_ACTIVE
       FROM EP_COURSES
       WHERE SLUG = :slug`,
      { slug }
    );
    const r = rows[0];
    if (!r) return null;
    return {
      courseId: r.COURSE_ID,
      courseCode: r.COURSE_CODE,
      programmeCode: r.PROGRAMME_CODE,
      srNo: r.SR_NO,
      slug: r.SLUG,
      courseName: r.COURSE_NAME,
      courseLabelMr: r.COURSE_LABEL_MR,
      durationOriginal: r.DURATION_ORIGINAL,
      durationDays: r.DURATION_DAYS,
      durationMr: r.DURATION_MR,
      durationEn: r.DURATION_EN,
      listedSeatCapacity: r.LISTED_SEAT_CAPACITY,
      isActive: r.IS_ACTIVE === 1,
    };
  }

  async listCourseCriteria(courseId: number): Promise<CourseCriterionRow[]> {
    const rows = await this.query<{
      CRITERION_ID: string;
      COURSE_ID: number;
      DISPLAY_ORDER: number;
      ENTRY_TYPE: "criterion" | "note";
      REQUIREMENT_CLASS: CourseCriterionRow["requirementClass"];
      MARATHI_KEYWORD: string | null;
      RAW_LINE_MR: string;
      CRITERION_TEXT_MR: string;
      CRITERION_TEXT_EN: string | null;
      EN_REVIEW_STATUS: "pending_review" | "approved";
    }>(
      `SELECT CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS,
              MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS
       FROM EP_COURSE_CRITERIA
       WHERE COURSE_ID = :courseId
       ORDER BY DISPLAY_ORDER ASC`,
      { courseId }
    );
    return rows.map((r) => ({
      criterionId: r.CRITERION_ID,
      courseId: r.COURSE_ID,
      displayOrder: r.DISPLAY_ORDER,
      entryType: r.ENTRY_TYPE,
      requirementClass: r.REQUIREMENT_CLASS,
      marathiKeyword: r.MARATHI_KEYWORD,
      rawLineMr: r.RAW_LINE_MR,
      criterionTextMr: r.CRITERION_TEXT_MR,
      criterionTextEn: r.CRITERION_TEXT_EN,
      enReviewStatus: r.EN_REVIEW_STATUS,
    }));
  }

  async listDocumentRequirements(courseId: number): Promise<DocumentRequirementRow[]> {
    const rows = await this.query<{
      DOC_REQUIREMENT_ID: string;
      COURSE_ID: number;
      DOCUMENT_CODE: string;
      CATEGORY: DocumentRequirementRow["category"];
      REQUIREMENT_STATUS: DocumentRequirementRow["requirementStatus"];
      TITLE_MR: string;
      TITLE_EN: string;
      DESCRIPTION_MR: string;
      DESCRIPTION_EN: string;
      DISPLAY_ORDER: number;
    }>(
      `SELECT DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS,
              TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER
       FROM EP_DOCUMENT_REQUIREMENTS
       WHERE COURSE_ID = :courseId
       ORDER BY DISPLAY_ORDER ASC`,
      { courseId }
    );
    return rows.map((r) => ({
      docRequirementId: r.DOC_REQUIREMENT_ID,
      courseId: r.COURSE_ID,
      documentCode: r.DOCUMENT_CODE,
      category: r.CATEGORY,
      requirementStatus: r.REQUIREMENT_STATUS,
      titleMr: r.TITLE_MR,
      titleEn: r.TITLE_EN,
      descriptionMr: r.DESCRIPTION_MR,
      descriptionEn: r.DESCRIPTION_EN,
      displayOrder: r.DISPLAY_ORDER,
    }));
  }

  private mapCapRow(r: {
    COURSE_ID: number;
    PROGRAMME_CODE: string;
    LISTED_SEAT_CAPACITY: number;
    APPROVED_APPLICATION_LIMIT: number;
    LIMIT_APPROVAL_STATUS: string;
    RECEIVED_COUNT: number;
    ACCEPTED_COUNT: number;
    REJECTED_COUNT: number;
    PENDING_SCRUTINY_COUNT: number;
    IS_PERMANENTLY_CLOSED: number;
    CLOSED_AT: Date | null;
  }): CourseCapacityRow {
    return {
      courseId: r.COURSE_ID,
      programmeCode: r.PROGRAMME_CODE,
      listedSeatCapacity: r.LISTED_SEAT_CAPACITY,
      approvedApplicationLimit: r.APPROVED_APPLICATION_LIMIT,
      limitApprovalStatus: r.LIMIT_APPROVAL_STATUS,
      receivedCount: r.RECEIVED_COUNT,
      acceptedCount: r.ACCEPTED_COUNT,
      rejectedCount: r.REJECTED_COUNT,
      pendingScrutinyCount: r.PENDING_SCRUTINY_COUNT,
      isPermanentlyClosed: r.IS_PERMANENTLY_CLOSED === 1,
      closedAtIso: r.CLOSED_AT ? r.CLOSED_AT.toISOString() : null,
    };
  }

  async getCourseCapacity(courseId: number, tx?: ITxContext): Promise<CourseCapacityRow | null> {
    const rows = await this.query<{
      COURSE_ID: number;
      PROGRAMME_CODE: string;
      LISTED_SEAT_CAPACITY: number;
      APPROVED_APPLICATION_LIMIT: number;
      LIMIT_APPROVAL_STATUS: string;
      RECEIVED_COUNT: number;
      ACCEPTED_COUNT: number;
      REJECTED_COUNT: number;
      PENDING_SCRUTINY_COUNT: number;
      IS_PERMANENTLY_CLOSED: number;
      CLOSED_AT: Date | null;
    }>(
      `SELECT COURSE_ID, PROGRAMME_CODE, LISTED_SEAT_CAPACITY, APPROVED_APPLICATION_LIMIT,
              LIMIT_APPROVAL_STATUS, RECEIVED_COUNT, ACCEPTED_COUNT, REJECTED_COUNT,
              PENDING_SCRUTINY_COUNT, IS_PERMANENTLY_CLOSED, CLOSED_AT
       FROM EP_COURSE_CAPACITY
       WHERE COURSE_ID = :courseId`,
      { courseId },
      tx
    );
    return rows[0] ? this.mapCapRow(rows[0]) : null;
  }

  async lockCourseCapacityForUpdate(
    courseId: number,
    tx: ITxContext
  ): Promise<CourseCapacityRow | null> {
    const rows = await this.query<{
      COURSE_ID: number;
      PROGRAMME_CODE: string;
      LISTED_SEAT_CAPACITY: number;
      APPROVED_APPLICATION_LIMIT: number;
      LIMIT_APPROVAL_STATUS: string;
      RECEIVED_COUNT: number;
      ACCEPTED_COUNT: number;
      REJECTED_COUNT: number;
      PENDING_SCRUTINY_COUNT: number;
      IS_PERMANENTLY_CLOSED: number;
      CLOSED_AT: Date | null;
    }>(
      `SELECT COURSE_ID, PROGRAMME_CODE, LISTED_SEAT_CAPACITY, APPROVED_APPLICATION_LIMIT,
              LIMIT_APPROVAL_STATUS, RECEIVED_COUNT, ACCEPTED_COUNT, REJECTED_COUNT,
              PENDING_SCRUTINY_COUNT, IS_PERMANENTLY_CLOSED, CLOSED_AT
       FROM EP_COURSE_CAPACITY
       WHERE COURSE_ID = :courseId
       FOR UPDATE WAIT 5`,
      { courseId },
      tx
    );
    return rows[0] ? this.mapCapRow(rows[0]) : null;
  }

  async saveCourseCapacity(cap: CourseCapacityRow, tx: ITxContext): Promise<void> {
    await this.exec(
      `UPDATE EP_COURSE_CAPACITY
       SET RECEIVED_COUNT = :receivedCount,
           ACCEPTED_COUNT = :acceptedCount,
           REJECTED_COUNT = :rejectedCount,
           PENDING_SCRUTINY_COUNT = :pendingScrutinyCount,
           IS_PERMANENTLY_CLOSED = :isClosed,
           CLOSED_AT = CASE WHEN :isClosed = 1 AND CLOSED_AT IS NULL THEN SYSTIMESTAMP ELSE CLOSED_AT END,
           UPDATED_AT = SYSTIMESTAMP
       WHERE COURSE_ID = :courseId`,
      {
        receivedCount: cap.receivedCount,
        acceptedCount: cap.acceptedCount,
        rejectedCount: cap.rejectedCount,
        pendingScrutinyCount: cap.pendingScrutinyCount,
        isClosed: cap.isPermanentlyClosed ? 1 : 0,
        courseId: cap.courseId,
      },
      tx
    );
  }

  async findIdempotency(key: string, tx?: ITxContext): Promise<IdempotencyEntry | null> {
    const rows = await this.query<{
      IDEMPOTENCY_KEY: string;
      PROGRAMME_CODE: string;
      COURSE_ID: number;
      PAYLOAD_SHA256: string;
      APPLICATION_ID: number;
      APPLICATION_NUMBER: string;
    }>(
      `SELECT IDEMPOTENCY_KEY, PROGRAMME_CODE, COURSE_ID, PAYLOAD_SHA256,
              APPLICATION_ID, APPLICATION_NUMBER
       FROM EP_APPLICATION_IDEMPOTENCY
       WHERE IDEMPOTENCY_KEY = :key`,
      { key },
      tx
    );
    const r = rows[0];
    if (!r) return null;
    return {
      idempotencyKey: r.IDEMPOTENCY_KEY,
      programmeCode: r.PROGRAMME_CODE,
      courseId: r.COURSE_ID,
      payloadSha256: r.PAYLOAD_SHA256,
      applicationId: r.APPLICATION_ID,
      applicationNumber: r.APPLICATION_NUMBER,
    };
  }

  async insertIdempotency(entry: IdempotencyEntry, tx: ITxContext): Promise<void> {
    await this.exec(
      `INSERT INTO EP_APPLICATION_IDEMPOTENCY
       (IDEMPOTENCY_KEY, PROGRAMME_CODE, COURSE_ID, PAYLOAD_SHA256, APPLICATION_ID, APPLICATION_NUMBER)
       VALUES (:key, :programmeCode, :courseId, :payloadSha256, :applicationId, :applicationNumber)`,
      {
        key: entry.idempotencyKey,
        programmeCode: entry.programmeCode,
        courseId: entry.courseId,
        payloadSha256: entry.payloadSha256,
        applicationId: entry.applicationId,
        applicationNumber: entry.applicationNumber,
      },
      tx
    );
  }

  async allocateApplicationId(tx: ITxContext): Promise<number> {
    const rows = await this.query<{ NEXT_ID: number }>(
      "SELECT SEQ_EP_APPLICATION_ID.NEXTVAL AS NEXT_ID FROM DUAL",
      {},
      tx
    );
    return rows[0]!.NEXT_ID;
  }

  async allocateSyntheticRefSequence(tx: ITxContext): Promise<number> {
    const rows = await this.query<{ NEXT_SEQ: number }>(
      "SELECT SEQ_EP_SYNTHETIC_REF_NO.NEXTVAL AS NEXT_SEQ FROM DUAL",
      {},
      tx
    );
    return rows[0]!.NEXT_SEQ;
  }

  async insertApplicationBundle(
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
  ): Promise<ApplicationRecord> {
    await this.exec(
      `INSERT INTO EP_APPLICATIONS
       (APPLICATION_ID, APPLICATION_NUMBER, PROGRAMME_CODE, COURSE_ID, STATUS_CODE, IS_SYNTHETIC)
       VALUES (:applicationId, :applicationNumber, :programmeCode, :courseId, 'SUBMITTED', :isSynthetic)`,
      {
        applicationId: input.applicationId,
        applicationNumber: input.applicationNumber,
        programmeCode: input.programmeCode,
        courseId: input.courseId,
        isSynthetic: input.isSynthetic ? 1 : 0,
      },
      tx
    );

    await this.exec(
      `INSERT INTO EP_APPLICANTS
       (APPLICANT_ID, APPLICATION_ID, FULL_NAME, GENDER_CODE, DATE_OF_BIRTH, CALCULATED_AGE_AT_SUBMIT,
        MOBILE_NUMBER, EMAIL_ADDRESS, HIGHEST_EDUCATION_CODE, ADDRESS_LINE, CLAIMED_CITY_CODE, PIN_CODE, RESIDENCE_PROOF_TYPE)
       VALUES (SEQ_EP_APPLICANT_ID.NEXTVAL, :applicationId, :fullName, :genderCode, TO_DATE(:dob, 'YYYY-MM-DD'),
               :age, :mobile, :email, :edu, :addr, :city, :pin, :resProof)`,
      {
        applicationId: input.applicationId,
        fullName: input.applicant.fullName,
        genderCode: input.applicant.genderCode,
        dob: input.applicant.dateOfBirthIso,
        age: input.applicant.calculatedAgeAtSubmit,
        mobile: input.applicant.mobileNumber,
        email: input.applicant.emailAddress,
        edu: input.applicant.highestEducationCode,
        addr: input.applicant.addressLine,
        city: input.applicant.claimedCityCode,
        pin: input.applicant.pinCode,
        resProof: input.applicant.residenceProofType,
      },
      tx
    );

    for (const resp of input.eligibilityResponses) {
      await this.exec(
        `INSERT INTO EP_APPLICATION_ELIGIBILITY
         (RESPONSE_ID, APPLICATION_ID, CRITERION_ID, DISPLAY_ORDER, ANSWER_CODE, SELECTED_EDUCATION_CODE)
         VALUES (SEQ_EP_ELIG_RESP_ID.NEXTVAL, :applicationId, :criterionId, :displayOrder, :answerCode, :selectedEdu)`,
        {
          applicationId: input.applicationId,
          criterionId: resp.criterionId,
          displayOrder: resp.displayOrder,
          answerCode: resp.answerCode,
          selectedEdu: resp.selectedEducationCode ?? null,
        },
        tx
      );
    }

    for (const doc of input.documents) {
      await this.exec(
        `INSERT INTO EP_APPLICATION_DOCUMENTS
         (APP_DOCUMENT_ID, APPLICATION_ID, DOC_REQUIREMENT_ID, STORAGE_OBJECT_ID, NORMALIZED_FILENAME,
          DETECTED_CONTENT_TYPE, FILE_SIZE_BYTES, SHA256_DIGEST, SCAN_STATUS, IS_APPLICABLE)
         VALUES (SEQ_EP_APP_DOC_ID.NEXTVAL, :applicationId, :docReqId, :storageId, :filename,
                 :contentType, :sizeBytes, :sha256, :scanStatus, :isApplicable)`,
        {
          applicationId: input.applicationId,
          docReqId: doc.docRequirementId,
          storageId: doc.storageObjectId,
          filename: doc.normalizedFilename,
          contentType: doc.detectedContentType,
          sizeBytes: doc.fileSizeBytes,
          sha256: doc.sha256Digest,
          scanStatus: doc.scanStatus,
          isApplicable: doc.isApplicable ? 1 : 0,
        },
        tx
      );
    }

    await this.exec(
      `INSERT INTO EP_APPLICATION_DECLARATIONS
       (DECLARATION_ID, APPLICATION_ID, DECLARATION_ACCEPTED, POLICY_VERSION)
       VALUES (SEQ_EP_DECLARATION_ID.NEXTVAL, :applicationId, 1, 'provisional-v1')`,
      { applicationId: input.applicationId },
      tx
    );

    await this.exec(
      `INSERT INTO EP_SCRUTINY_RECORDS (SCRUTINY_ID, APPLICATION_ID, IS_FINALIZED)
       VALUES (SEQ_EP_SCRUTINY_ID.NEXTVAL, :applicationId, 0)`,
      { applicationId: input.applicationId },
      tx
    );

    for (const cv of input.criterionVerifications) {
      await this.exec(
        `INSERT INTO EP_ELIGIBILITY_VERIFICATIONS
         (VERIFICATION_ID, APPLICATION_ID, CRITERION_ID, VERIFICATION_STATUS, REMARKS)
         VALUES (SEQ_EP_ELIG_VERIF_ID.NEXTVAL, :applicationId, :criterionId, :status, :remarks)`,
        {
          applicationId: input.applicationId,
          criterionId: cv.itemId,
          status: cv.verificationStatus,
          remarks: cv.remarks,
        },
        tx
      );
    }

    for (const dv of input.documentVerifications) {
      await this.exec(
        `INSERT INTO EP_DOCUMENT_VERIFICATIONS
         (VERIFICATION_ID, APPLICATION_ID, DOC_REQUIREMENT_ID, VERIFICATION_STATUS, REMARKS)
         VALUES (SEQ_EP_DOC_VERIF_ID.NEXTVAL, :applicationId, :docReqId, :status, :remarks)`,
        {
          applicationId: input.applicationId,
          docReqId: dv.itemId,
          status: dv.verificationStatus,
          remarks: dv.remarks,
        },
        tx
      );
    }

    await this.appendStatusHistory(
      {
        applicationId: input.applicationId,
        previousStatus: null,
        newStatus: "SUBMITTED",
        actorId: input.actorId,
        reasonMr: null,
        reasonEn: null,
      },
      tx
    );

    const created = await this.findApplicationByNumber(input.applicationNumber, tx);
    return created!;
  }

  private mapAppRow(r: {
    APPLICATION_ID: number;
    APPLICATION_NUMBER: string;
    PROGRAMME_CODE: string;
    COURSE_ID: number;
    STATUS_CODE: ApplicationStatusCode;
    IS_SYNTHETIC: number;
    SUBMITTED_AT: Date;
    DECISION_AT: Date | null;
    REJECTION_REASON_MR: string | null;
    REJECTION_REASON_EN: string | null;
  }): ApplicationRecord {
    return {
      applicationId: r.APPLICATION_ID,
      applicationNumber: r.APPLICATION_NUMBER,
      programmeCode: r.PROGRAMME_CODE,
      courseId: r.COURSE_ID,
      statusCode: r.STATUS_CODE,
      isSynthetic: r.IS_SYNTHETIC === 1,
      submittedAtIso: r.SUBMITTED_AT.toISOString(),
      decisionAtIso: r.DECISION_AT ? r.DECISION_AT.toISOString() : null,
      rejectionReasonMr: r.REJECTION_REASON_MR,
      rejectionReasonEn: r.REJECTION_REASON_EN,
    };
  }

  async findApplicationByNumber(
    applicationNumber: string,
    tx?: ITxContext
  ): Promise<ApplicationRecord | null> {
    const rows = await this.query<{
      APPLICATION_ID: number;
      APPLICATION_NUMBER: string;
      PROGRAMME_CODE: string;
      COURSE_ID: number;
      STATUS_CODE: ApplicationStatusCode;
      IS_SYNTHETIC: number;
      SUBMITTED_AT: Date;
      DECISION_AT: Date | null;
      REJECTION_REASON_MR: string | null;
      REJECTION_REASON_EN: string | null;
    }>(
      `SELECT APPLICATION_ID, APPLICATION_NUMBER, PROGRAMME_CODE, COURSE_ID, STATUS_CODE,
              IS_SYNTHETIC, SUBMITTED_AT, DECISION_AT, REJECTION_REASON_MR, REJECTION_REASON_EN
       FROM EP_APPLICATIONS
       WHERE APPLICATION_NUMBER = :applicationNumber`,
      { applicationNumber },
      tx
    );
    return rows[0] ? this.mapAppRow(rows[0]) : null;
  }

  async lockApplicationForUpdate(
    applicationNumber: string,
    tx: ITxContext
  ): Promise<ApplicationRecord | null> {
    const rows = await this.query<{
      APPLICATION_ID: number;
      APPLICATION_NUMBER: string;
      PROGRAMME_CODE: string;
      COURSE_ID: number;
      STATUS_CODE: ApplicationStatusCode;
      IS_SYNTHETIC: number;
      SUBMITTED_AT: Date;
      DECISION_AT: Date | null;
      REJECTION_REASON_MR: string | null;
      REJECTION_REASON_EN: string | null;
    }>(
      `SELECT APPLICATION_ID, APPLICATION_NUMBER, PROGRAMME_CODE, COURSE_ID, STATUS_CODE,
              IS_SYNTHETIC, SUBMITTED_AT, DECISION_AT, REJECTION_REASON_MR, REJECTION_REASON_EN
       FROM EP_APPLICATIONS
       WHERE APPLICATION_NUMBER = :applicationNumber
       FOR UPDATE WAIT 5`,
      { applicationNumber },
      tx
    );
    return rows[0] ? this.mapAppRow(rows[0]) : null;
  }

  async findApplicantByApplicationId(applicationId: number): Promise<ApplicantRecord | null> {
    const rows = await this.query<{
      APPLICANT_ID: number;
      APPLICATION_ID: number;
      FULL_NAME: string;
      GENDER_CODE: string;
      DOB_STR: string;
      CALCULATED_AGE_AT_SUBMIT: number;
      MOBILE_NUMBER: string;
      EMAIL_ADDRESS: string | null;
      HIGHEST_EDUCATION_CODE: string;
      ADDRESS_LINE: string;
      CLAIMED_CITY_CODE: string;
      PIN_CODE: string;
      RESIDENCE_PROOF_TYPE: string;
    }>(
      `SELECT APPLICANT_ID, APPLICATION_ID, FULL_NAME, GENDER_CODE,
              TO_CHAR(DATE_OF_BIRTH, 'YYYY-MM-DD') AS DOB_STR,
              CALCULATED_AGE_AT_SUBMIT, MOBILE_NUMBER, EMAIL_ADDRESS,
              HIGHEST_EDUCATION_CODE, ADDRESS_LINE, CLAIMED_CITY_CODE, PIN_CODE, RESIDENCE_PROOF_TYPE
       FROM EP_APPLICANTS
       WHERE APPLICATION_ID = :applicationId`,
      { applicationId }
    );
    const r = rows[0];
    if (!r) return null;
    return {
      applicantId: r.APPLICANT_ID,
      applicationId: r.APPLICATION_ID,
      fullName: r.FULL_NAME,
      genderCode: r.GENDER_CODE,
      dateOfBirthIso: r.DOB_STR,
      calculatedAgeAtSubmit: r.CALCULATED_AGE_AT_SUBMIT,
      mobileNumber: r.MOBILE_NUMBER,
      emailAddress: r.EMAIL_ADDRESS,
      highestEducationCode: r.HIGHEST_EDUCATION_CODE,
      addressLine: r.ADDRESS_LINE,
      claimedCityCode: r.CLAIMED_CITY_CODE,
      pinCode: r.PIN_CODE,
      residenceProofType: r.RESIDENCE_PROOF_TYPE,
    };
  }

  async listApplications(filter: {
    programmeCode: string;
    statusCode?: ApplicationStatusCode;
    courseSlug?: string;
    sortBy?: "submitted_at" | "application_number" | "status_code";
    sortDir?: "asc" | "desc";
  }) {
    const sortColumn =
      SORT_COLUMN_ALLOWLIST[filter.sortBy ?? "submitted_at"] ?? "a.SUBMITTED_AT";
    const sortDir = filter.sortDir === "asc" ? "ASC" : "DESC";

    const rows = await this.query<{
      APPLICATION_ID: number;
      APPLICATION_NUMBER: string;
      PROGRAMME_CODE: string;
      COURSE_ID: number;
      STATUS_CODE: ApplicationStatusCode;
      IS_SYNTHETIC: number;
      SUBMITTED_AT: Date;
      DECISION_AT: Date | null;
      REJECTION_REASON_MR: string | null;
      REJECTION_REASON_EN: string | null;
      COURSE_SLUG: string;
      COURSE_NAME: string;
      FULL_NAME: string;
    }>(
      `SELECT a.APPLICATION_ID, a.APPLICATION_NUMBER, a.PROGRAMME_CODE, a.COURSE_ID,
              a.STATUS_CODE, a.IS_SYNTHETIC, a.SUBMITTED_AT, a.DECISION_AT,
              a.REJECTION_REASON_MR, a.REJECTION_REASON_EN,
              c.SLUG AS COURSE_SLUG, c.COURSE_NAME, ap.FULL_NAME
       FROM EP_APPLICATIONS a
       JOIN EP_COURSES c ON c.COURSE_ID = a.COURSE_ID
       JOIN EP_APPLICANTS ap ON ap.APPLICATION_ID = a.APPLICATION_ID
       WHERE a.PROGRAMME_CODE = :programmeCode
         AND (:statusCode IS NULL OR a.STATUS_CODE = :statusCode)
         AND (:courseSlug IS NULL OR c.SLUG = :courseSlug)
       ORDER BY ${sortColumn} ${sortDir}`,
      {
        programmeCode: filter.programmeCode,
        statusCode: filter.statusCode ?? null,
        courseSlug: filter.courseSlug ?? null,
      }
    );

    return rows.map((r) => ({
      ...this.mapAppRow(r),
      courseSlug: r.COURSE_SLUG,
      courseName: r.COURSE_NAME,
      applicantName: r.FULL_NAME,
    }));
  }

  async updateApplicationStatus(
    applicationId: number,
    statusCode: ApplicationStatusCode,
    rejectionReason: string | null,
    isFinalized: boolean,
    tx: ITxContext
  ): Promise<void> {
    await this.exec(
      `UPDATE EP_APPLICATIONS
       SET STATUS_CODE = :statusCode,
           DECISION_AT = CASE WHEN :statusCode IN ('ACCEPTED', 'REJECTED') THEN SYSTIMESTAMP ELSE DECISION_AT END,
           REJECTION_REASON_MR = :rejectionReason,
           REJECTION_REASON_EN = :rejectionReason,
           UPDATED_AT = SYSTIMESTAMP
       WHERE APPLICATION_ID = :applicationId`,
      { applicationId, statusCode, rejectionReason },
      tx
    );

    await this.exec(
      `UPDATE EP_SCRUTINY_RECORDS
       SET STARTED_AT = CASE WHEN :statusCode = 'UNDER_REVIEW' AND STARTED_AT IS NULL THEN SYSTIMESTAMP ELSE STARTED_AT END,
           COMPLETED_AT = CASE WHEN :isFinalized = 1 THEN SYSTIMESTAMP ELSE COMPLETED_AT END,
           IS_FINALIZED = :isFinalized,
           UPDATED_AT = SYSTIMESTAMP
       WHERE APPLICATION_ID = :applicationId`,
      { applicationId, statusCode, isFinalized: isFinalized ? 1 : 0 },
      tx
    );
  }

  async appendStatusHistory(
    input: {
      applicationId: number;
      previousStatus: ApplicationStatusCode | null;
      newStatus: ApplicationStatusCode;
      actorId: string;
      reasonMr: string | null;
      reasonEn: string | null;
    },
    tx: ITxContext
  ): Promise<void> {
    await this.exec(
      `INSERT INTO EP_APPLICATION_STATUS_HISTORY
       (HISTORY_ID, APPLICATION_ID, PREVIOUS_STATUS, NEW_STATUS, ACTOR_ID, REASON_MR, REASON_EN)
       VALUES (SEQ_EP_STATUS_HIST_ID.NEXTVAL, :applicationId, :prevStatus, :newStatus, :actorId, :reasonMr, :reasonEn)`,
      {
        applicationId: input.applicationId,
        prevStatus: input.previousStatus,
        newStatus: input.newStatus,
        actorId: input.actorId,
        reasonMr: input.reasonMr,
        reasonEn: input.reasonEn,
      },
      tx
    );
  }

  async listStatusHistory(applicationId: number): Promise<StatusHistoryRow[]> {
    const rows = await this.query<{
      HISTORY_ID: number;
      APPLICATION_ID: number;
      PREVIOUS_STATUS: ApplicationStatusCode | null;
      NEW_STATUS: ApplicationStatusCode;
      ACTOR_ID: string;
      REASON_MR: string | null;
      REASON_EN: string | null;
      OCCURRED_AT: Date;
    }>(
      `SELECT HISTORY_ID, APPLICATION_ID, PREVIOUS_STATUS, NEW_STATUS, ACTOR_ID, REASON_MR, REASON_EN, OCCURRED_AT
       FROM EP_APPLICATION_STATUS_HISTORY
       WHERE APPLICATION_ID = :applicationId
       ORDER BY OCCURRED_AT ASC, HISTORY_ID ASC`,
      { applicationId }
    );
    return rows.map((r) => ({
      historyId: r.HISTORY_ID,
      applicationId: r.APPLICATION_ID,
      previousStatus: r.PREVIOUS_STATUS,
      newStatus: r.NEW_STATUS,
      actorId: r.ACTOR_ID,
      reasonMr: r.REASON_MR,
      reasonEn: r.REASON_EN,
      occurredAtIso: r.OCCURRED_AT.toISOString(),
    }));
  }

  async listApplicationDocuments(applicationId: number): Promise<ApplicationDocumentRecord[]> {
    const rows = await this.query<{
      APP_DOCUMENT_ID: number;
      APPLICATION_ID: number;
      DOC_REQUIREMENT_ID: string;
      STORAGE_OBJECT_ID: string;
      NORMALIZED_FILENAME: string;
      DETECTED_CONTENT_TYPE: string;
      FILE_SIZE_BYTES: number;
      SHA256_DIGEST: string;
      SCAN_STATUS: ApplicationDocumentRecord["scanStatus"];
      IS_APPLICABLE: number;
      UPLOADED_AT: Date;
    }>(
      `SELECT APP_DOCUMENT_ID, APPLICATION_ID, DOC_REQUIREMENT_ID, STORAGE_OBJECT_ID,
              NORMALIZED_FILENAME, DETECTED_CONTENT_TYPE, FILE_SIZE_BYTES, SHA256_DIGEST,
              SCAN_STATUS, IS_APPLICABLE, UPLOADED_AT
       FROM EP_APPLICATION_DOCUMENTS
       WHERE APPLICATION_ID = :applicationId`,
      { applicationId }
    );
    return rows.map((r) => ({
      appDocumentId: r.APP_DOCUMENT_ID,
      applicationId: r.APPLICATION_ID,
      docRequirementId: r.DOC_REQUIREMENT_ID,
      storageObjectId: r.STORAGE_OBJECT_ID,
      normalizedFilename: r.NORMALIZED_FILENAME,
      detectedContentType: r.DETECTED_CONTENT_TYPE,
      fileSizeBytes: r.FILE_SIZE_BYTES,
      sha256Digest: r.SHA256_DIGEST,
      scanStatus: r.SCAN_STATUS,
      isApplicable: r.IS_APPLICABLE === 1,
      uploadedAtIso: r.UPLOADED_AT.toISOString(),
    }));
  }

  async listEligibilityVerifications(
    applicationId: number,
    tx?: ITxContext
  ): Promise<VerificationItemRow[]> {
    const rows = await this.query<{
      CRITERION_ID: string;
      VERIFICATION_STATUS: VerificationStatusCode;
      REMARKS: string | null;
    }>(
      `SELECT CRITERION_ID, VERIFICATION_STATUS, REMARKS
       FROM EP_ELIGIBILITY_VERIFICATIONS
       WHERE APPLICATION_ID = :applicationId`,
      { applicationId },
      tx
    );
    return rows.map((r) => ({
      itemId: r.CRITERION_ID,
      verificationStatus: r.VERIFICATION_STATUS,
      remarks: r.REMARKS ?? "",
    }));
  }

  async updateEligibilityVerification(
    applicationId: number,
    criterionId: string,
    status: VerificationStatusCode,
    remarks: string,
    userId: number,
    tx: ITxContext
  ): Promise<void> {
    await this.exec(
      `UPDATE EP_ELIGIBILITY_VERIFICATIONS
       SET VERIFICATION_STATUS = :status,
           REMARKS = :remarks,
           UPDATED_BY_USER_ID = :userId,
           UPDATED_AT = SYSTIMESTAMP
       WHERE APPLICATION_ID = :applicationId AND CRITERION_ID = :criterionId`,
      { applicationId, criterionId, status, remarks, userId },
      tx
    );
  }

  async listDocumentVerifications(
    applicationId: number,
    tx?: ITxContext
  ): Promise<VerificationItemRow[]> {
    const rows = await this.query<{
      DOC_REQUIREMENT_ID: string;
      VERIFICATION_STATUS: VerificationStatusCode;
      REMARKS: string | null;
    }>(
      `SELECT DOC_REQUIREMENT_ID, VERIFICATION_STATUS, REMARKS
       FROM EP_DOCUMENT_VERIFICATIONS
       WHERE APPLICATION_ID = :applicationId`,
      { applicationId },
      tx
    );
    return rows.map((r) => ({
      itemId: r.DOC_REQUIREMENT_ID,
      verificationStatus: r.VERIFICATION_STATUS,
      remarks: r.REMARKS ?? "",
    }));
  }

  async updateDocumentVerification(
    applicationId: number,
    docRequirementId: string,
    status: VerificationStatusCode,
    remarks: string,
    userId: number,
    tx: ITxContext
  ): Promise<void> {
    await this.exec(
      `UPDATE EP_DOCUMENT_VERIFICATIONS
       SET VERIFICATION_STATUS = :status,
           REMARKS = :remarks,
           UPDATED_BY_USER_ID = :userId,
           UPDATED_AT = SYSTIMESTAMP
       WHERE APPLICATION_ID = :applicationId AND DOC_REQUIREMENT_ID = :docRequirementId`,
      { applicationId, docRequirementId, status, remarks, userId },
      tx
    );
  }

  async insertDecision(
    input: Omit<DecisionRow, "decisionId" | "decidedAtIso">,
    tx: ITxContext
  ): Promise<DecisionRow> {
    const seqRows = await this.query<{ NEXT_ID: number }>(
      "SELECT SEQ_EP_DECISION_ID.NEXTVAL AS NEXT_ID FROM DUAL",
      {},
      tx
    );
    const decisionId = seqRows[0]!.NEXT_ID;

    await this.exec(
      `INSERT INTO EP_APPLICATION_DECISIONS
       (DECISION_ID, APPLICATION_ID, DECISION_CODE, REJECTION_REASON_MR, REJECTION_REASON_EN,
        DECIDED_BY_USER_ID, RECEIVED_COUNT_AT_DECISION)
       VALUES (:decisionId, :applicationId, :decisionCode, :rejMr, :rejEn, :userId, :receivedCount)`,
      {
        decisionId,
        applicationId: input.applicationId,
        decisionCode: input.decisionCode,
        rejMr: input.rejectionReasonMr,
        rejEn: input.rejectionReasonEn,
        userId: input.decidedByUserId,
        receivedCount: input.receivedCountAtDecision,
      },
      tx
    );

    return {
      ...input,
      decisionId,
      decidedAtIso: new Date().toISOString(),
    };
  }

  async findDecisionByApplicationId(applicationId: number): Promise<DecisionRow | null> {
    const rows = await this.query<{
      DECISION_ID: number;
      APPLICATION_ID: number;
      DECISION_CODE: "ACCEPTED" | "REJECTED";
      REJECTION_REASON_MR: string | null;
      REJECTION_REASON_EN: string | null;
      DECIDED_BY_USER_ID: number;
      DECIDED_AT: Date;
      RECEIVED_COUNT_AT_DECISION: number;
    }>(
      `SELECT DECISION_ID, APPLICATION_ID, DECISION_CODE, REJECTION_REASON_MR, REJECTION_REASON_EN,
              DECIDED_BY_USER_ID, DECIDED_AT, RECEIVED_COUNT_AT_DECISION
       FROM EP_APPLICATION_DECISIONS
       WHERE APPLICATION_ID = :applicationId`,
      { applicationId }
    );
    const r = rows[0];
    if (!r) return null;
    return {
      decisionId: r.DECISION_ID,
      applicationId: r.APPLICATION_ID,
      decisionCode: r.DECISION_CODE,
      rejectionReasonMr: r.REJECTION_REASON_MR,
      rejectionReasonEn: r.REJECTION_REASON_EN,
      decidedByUserId: r.DECIDED_BY_USER_ID,
      decidedAtIso: r.DECIDED_AT.toISOString(),
      receivedCountAtDecision: r.RECEIVED_COUNT_AT_DECISION,
    };
  }

  private async hydrateAdminUser(base: {
    USER_ID: number;
    USERNAME: string;
    DISPLAY_NAME_MR: string;
    DISPLAY_NAME_EN: string;
    ACCOUNT_STATUS: AdminUserRecord["accountStatus"];
    DEPARTMENT_CODE: string;
    PASSWORD_HASH: string;
    PERMISSION_VERSION: number;
    IS_SYNTHETIC: number;
  }): Promise<AdminUserRecord> {
    const roles = await this.query<{ ROLE_CODE: ProposedRoleCode }>(
      "SELECT ROLE_CODE FROM EP_USER_ROLES WHERE USER_ID = :userId",
      { userId: base.USER_ID }
    );
    const perms = await this.query<{ PERMISSION_CODE: AdminPermission }>(
      `SELECT DISTINCT rp.PERMISSION_CODE
       FROM EP_USER_ROLES ur
       JOIN EP_ROLE_PERMISSIONS rp ON rp.ROLE_CODE = ur.ROLE_CODE
       WHERE ur.USER_ID = :userId`,
      { userId: base.USER_ID }
    );
    const progs = await this.query<{ PROGRAMME_CODE: string }>(
      "SELECT PROGRAMME_CODE FROM EP_USER_PROGRAMME_ACCESS WHERE USER_ID = :userId",
      { userId: base.USER_ID }
    );

    return {
      userId: base.USER_ID,
      username: base.USERNAME,
      displayNameMr: base.DISPLAY_NAME_MR,
      displayNameEn: base.DISPLAY_NAME_EN,
      accountStatus: base.ACCOUNT_STATUS,
      departmentCode: base.DEPARTMENT_CODE,
      passwordHash: base.PASSWORD_HASH,
      permissionVersion: base.PERMISSION_VERSION,
      isSynthetic: base.IS_SYNTHETIC === 1,
      roles: roles.map((r) => r.ROLE_CODE),
      effectivePermissions: perms.map((p) => p.PERMISSION_CODE),
      allowedProgrammeCodes: progs.map((p) => p.PROGRAMME_CODE),
    };
  }

  async findAdminUserByUsername(username: string): Promise<AdminUserRecord | null> {
    const rows = await this.query<{
      USER_ID: number;
      USERNAME: string;
      DISPLAY_NAME_MR: string;
      DISPLAY_NAME_EN: string;
      ACCOUNT_STATUS: AdminUserRecord["accountStatus"];
      DEPARTMENT_CODE: string;
      PASSWORD_HASH: string;
      PERMISSION_VERSION: number;
      IS_SYNTHETIC: number;
    }>(
      `SELECT USER_ID, USERNAME, DISPLAY_NAME_MR, DISPLAY_NAME_EN, ACCOUNT_STATUS,
              DEPARTMENT_CODE, PASSWORD_HASH, PERMISSION_VERSION, IS_SYNTHETIC
       FROM EP_ADMIN_USERS
       WHERE LOWER(USERNAME) = LOWER(:username)`,
      { username }
    );
    return rows[0] ? this.hydrateAdminUser(rows[0]) : null;
  }

  async findAdminUserById(userId: number): Promise<AdminUserRecord | null> {
    const rows = await this.query<{
      USER_ID: number;
      USERNAME: string;
      DISPLAY_NAME_MR: string;
      DISPLAY_NAME_EN: string;
      ACCOUNT_STATUS: AdminUserRecord["accountStatus"];
      DEPARTMENT_CODE: string;
      PASSWORD_HASH: string;
      PERMISSION_VERSION: number;
      IS_SYNTHETIC: number;
    }>(
      `SELECT USER_ID, USERNAME, DISPLAY_NAME_MR, DISPLAY_NAME_EN, ACCOUNT_STATUS,
              DEPARTMENT_CODE, PASSWORD_HASH, PERMISSION_VERSION, IS_SYNTHETIC
       FROM EP_ADMIN_USERS
       WHERE USER_ID = :userId`,
      { userId }
    );
    return rows[0] ? this.hydrateAdminUser(rows[0]) : null;
  }

  async insertSession(session: AuthSessionRecord): Promise<void> {
    await this.exec(
      `INSERT INTO EP_AUTH_SESSIONS
       (SESSION_ID, TOKEN_DIGEST_SHA256, CSRF_TOKEN, USER_ID, PERMISSION_VERSION,
        PROVIDER_TYPE, IDLE_EXPIRES_AT, ABSOLUTE_EXPIRES_AT)
       VALUES (:sessionId, :digest, :csrf, :userId, :permVer, :provider,
               TO_TIMESTAMP_TZ(:idleExp, 'YYYY-MM-DD"T"HH24:MI:SS.FF3"Z"'),
               TO_TIMESTAMP_TZ(:absExp, 'YYYY-MM-DD"T"HH24:MI:SS.FF3"Z"'))`,
      {
        sessionId: session.sessionId,
        digest: session.tokenDigestSha256,
        csrf: session.csrfToken,
        userId: session.userId,
        permVer: session.permissionVersion,
        provider: session.providerType,
        idleExp: session.idleExpiresAtIso,
        absExp: session.absoluteExpiresAtIso,
      }
    );
  }

  async findSessionByTokenDigest(digest: string): Promise<AuthSessionRecord | null> {
    const rows = await this.query<{
      SESSION_ID: string;
      TOKEN_DIGEST_SHA256: string;
      CSRF_TOKEN: string;
      USER_ID: number;
      PERMISSION_VERSION: number;
      PROVIDER_TYPE: string;
      IDLE_EXPIRES_AT: Date;
      ABSOLUTE_EXPIRES_AT: Date;
      REVOKED_AT: Date | null;
      REVOKE_REASON: string | null;
    }>(
      `SELECT SESSION_ID, TOKEN_DIGEST_SHA256, CSRF_TOKEN, USER_ID, PERMISSION_VERSION,
              PROVIDER_TYPE, IDLE_EXPIRES_AT, ABSOLUTE_EXPIRES_AT, REVOKED_AT, REVOKE_REASON
       FROM EP_AUTH_SESSIONS
       WHERE TOKEN_DIGEST_SHA256 = :digest`,
      { digest }
    );
    const r = rows[0];
    if (!r) return null;
    return {
      sessionId: r.SESSION_ID,
      tokenDigestSha256: r.TOKEN_DIGEST_SHA256,
      csrfToken: r.CSRF_TOKEN,
      userId: r.USER_ID,
      permissionVersion: r.PERMISSION_VERSION,
      providerType: r.PROVIDER_TYPE,
      idleExpiresAtIso: r.IDLE_EXPIRES_AT.toISOString(),
      absoluteExpiresAtIso: r.ABSOLUTE_EXPIRES_AT.toISOString(),
      revokedAtIso: r.REVOKED_AT ? r.REVOKED_AT.toISOString() : null,
      revokeReason: r.REVOKE_REASON,
    };
  }

  async listActiveSessionsByUserId(userId: number): Promise<AuthSessionRecord[]> {
    const rows = await this.query<{
      SESSION_ID: string;
      TOKEN_DIGEST_SHA256: string;
      CSRF_TOKEN: string;
      USER_ID: number;
      PERMISSION_VERSION: number;
      PROVIDER_TYPE: string;
      IDLE_EXPIRES_AT: Date;
      ABSOLUTE_EXPIRES_AT: Date;
      REVOKED_AT: Date | null;
      REVOKE_REASON: string | null;
    }>(
      `SELECT SESSION_ID, TOKEN_DIGEST_SHA256, CSRF_TOKEN, USER_ID, PERMISSION_VERSION,
              PROVIDER_TYPE, IDLE_EXPIRES_AT, ABSOLUTE_EXPIRES_AT, REVOKED_AT, REVOKE_REASON
       FROM EP_AUTH_SESSIONS
       WHERE USER_ID = :userId AND REVOKED_AT IS NULL`,
      { userId }
    );
    return rows.map((r) => ({
      sessionId: r.SESSION_ID,
      tokenDigestSha256: r.TOKEN_DIGEST_SHA256,
      csrfToken: r.CSRF_TOKEN,
      userId: r.USER_ID,
      permissionVersion: r.PERMISSION_VERSION,
      providerType: r.PROVIDER_TYPE,
      idleExpiresAtIso: r.IDLE_EXPIRES_AT.toISOString(),
      absoluteExpiresAtIso: r.ABSOLUTE_EXPIRES_AT.toISOString(),
      revokedAtIso: null,
      revokeReason: r.REVOKE_REASON,
    }));
  }

  async updateSession(session: AuthSessionRecord): Promise<void> {
    await this.exec(
      `UPDATE EP_AUTH_SESSIONS
       SET IDLE_EXPIRES_AT = TO_TIMESTAMP_TZ(:idleExp, 'YYYY-MM-DD"T"HH24:MI:SS.FF3"Z"'),
           LAST_SEEN_AT = SYSTIMESTAMP,
           REVOKED_AT = CASE WHEN :revoked = 1 THEN SYSTIMESTAMP ELSE REVOKED_AT END,
           REVOKE_REASON = :reason
       WHERE SESSION_ID = :sessionId`,
      {
        sessionId: session.sessionId,
        idleExp: session.idleExpiresAtIso,
        revoked: session.revokedAtIso ? 1 : 0,
        reason: session.revokeReason,
      }
    );
  }

  async recordLoginAttempt(input: {
    username: string;
    clientBucketKey: string;
    wasSuccess: boolean;
    failureReasonCode: string | null;
  }): Promise<void> {
    await this.exec(
      `INSERT INTO EP_LOGIN_ATTEMPTS
       (ATTEMPT_ID, USERNAME_ATTEMPTED, CLIENT_BUCKET_KEY, WAS_SUCCESS, FAILURE_REASON_CODE)
       VALUES (SEQ_EP_LOGIN_ATTEMPT_ID.NEXTVAL, :username, :bucket, :wasSuccess, :reason)`,
      {
        username: input.username,
        bucket: input.clientBucketKey,
        wasSuccess: input.wasSuccess ? 1 : 0,
        reason: input.failureReasonCode,
      }
    );
  }

  async saveVerificationChallenge(challenge: VerificationChallengeRow): Promise<void> {
    await this.exec(
      `INSERT INTO EP_APPLICANT_VERIF_CHALLENGES
       (CHALLENGE_ID, APPLICATION_NUMBER, CHANNEL_CODE, OTP_DIGEST_SHA256, EXPIRES_AT, ATTEMPTS_REMAINING, IS_CONSUMED)
       VALUES (:id, :appNo, :channel, :digest,
               TO_TIMESTAMP_TZ(:expIso, 'YYYY-MM-DD"T"HH24:MI:SS.FF3"Z"'),
               :attempts, :consumed)`,
      {
        id: challenge.challengeId,
        appNo: challenge.applicationNumber,
        channel: challenge.channelCode,
        digest: challenge.otpDigestSha256,
        expIso: new Date(challenge.expiresAtMs).toISOString(),
        attempts: challenge.attemptsRemaining,
        consumed: challenge.isConsumed ? 1 : 0,
      }
    );
  }

  async findVerificationChallenge(
    challengeId: string
  ): Promise<VerificationChallengeRow | null> {
    const rows = await this.query<{
      CHALLENGE_ID: string;
      APPLICATION_NUMBER: string;
      CHANNEL_CODE: string;
      OTP_DIGEST_SHA256: string;
      EXPIRES_AT: Date;
      ATTEMPTS_REMAINING: number;
      IS_CONSUMED: number;
    }>(
      `SELECT CHALLENGE_ID, APPLICATION_NUMBER, CHANNEL_CODE, OTP_DIGEST_SHA256,
              EXPIRES_AT, ATTEMPTS_REMAINING, IS_CONSUMED
       FROM EP_APPLICANT_VERIF_CHALLENGES
       WHERE CHALLENGE_ID = :challengeId`,
      { challengeId }
    );
    const r = rows[0];
    if (!r) return null;
    return {
      challengeId: r.CHALLENGE_ID,
      applicationNumber: r.APPLICATION_NUMBER,
      channelCode: r.CHANNEL_CODE,
      otpDigestSha256: r.OTP_DIGEST_SHA256,
      expiresAtMs: r.EXPIRES_AT.getTime(),
      attemptsRemaining: r.ATTEMPTS_REMAINING,
      isConsumed: r.IS_CONSUMED === 1,
    };
  }

  async updateVerificationChallenge(
    challenge: VerificationChallengeRow
  ): Promise<void> {
    await this.exec(
      `UPDATE EP_APPLICANT_VERIF_CHALLENGES
       SET ATTEMPTS_REMAINING = :attempts,
           IS_CONSUMED = :consumed
       WHERE CHALLENGE_ID = :id`,
      {
        id: challenge.challengeId,
        attempts: challenge.attemptsRemaining,
        consumed: challenge.isConsumed ? 1 : 0,
      }
    );
  }

  async appendApplicationAudit(
    event: ApplicationAuditInput,
    tx?: ITxContext
  ): Promise<void> {
    await this.exec(
      `INSERT INTO EP_APPLICATION_AUDIT_LOGS
       (AUDIT_EVENT_ID, ENTITY_TYPE, ENTITY_ID, ACTION_TYPE, PREVIOUS_STATE, NEW_STATE,
        ACTOR_ID, CORRELATION_ID, REMARKS)
       VALUES (SEQ_EP_APP_AUDIT_ID.NEXTVAL, :entityType, :entityId, :actionType, :prevState,
               :newState, :actorId, :correlationId, :remarks)`,
      {
        entityType: event.entityType,
        entityId: event.entityId,
        actionType: event.actionType,
        prevState: event.previousState,
        newState: event.newState,
        actorId: event.actorId,
        correlationId: event.correlationId,
        remarks: event.remarks ?? null,
      },
      tx
    );
  }

  async appendSecurityAudit(event: SecurityAuditInput): Promise<void> {
    await this.exec(
      `INSERT INTO EP_SECURITY_AUDIT_LOGS
       (SEC_AUDIT_ID, EVENT_TYPE, ACTOR_ID, USER_ID, SESSION_ID, RESOURCE_TYPE,
        RESOURCE_ID, PERMISSION_CHECKED, OUTCOME, REASON_CODE)
       VALUES (SEQ_EP_SEC_AUDIT_ID.NEXTVAL, :eventType, :actorId, :userId, :sessionId,
               :resType, :resId, :perm, :outcome, :reason)`,
      {
        eventType: event.eventType,
        actorId: event.actorId,
        userId: event.userId ?? null,
        sessionId: event.sessionId ?? null,
        resType: event.resourceType ?? null,
        resId: event.resourceId ?? null,
        perm: event.permissionChecked ?? null,
        outcome: event.outcome,
        reason: event.reasonCode ?? null,
      }
    );
  }

  async getCourseReportingRows(programmeCode: string) {
    const rows = await this.query<{
      SR_NO: number;
      COURSE_CODE: string;
      SLUG: string;
      COURSE_NAME: string;
      LISTED_SEAT_CAPACITY: number;
      APPROVED_APPLICATION_LIMIT: number;
      RECEIVED_COUNT: number;
      SUBMITTED_COUNT: number;
      UNDER_REVIEW_COUNT: number;
      ACCEPTED_COUNT: number;
      REJECTED_COUNT: number;
      PENDING_SCRUTINY_COUNT: number;
      IS_PERMANENTLY_CLOSED: number;
    }>(
      `SELECT SR_NO, COURSE_CODE, SLUG, COURSE_NAME, LISTED_SEAT_CAPACITY, APPROVED_APPLICATION_LIMIT,
              RECEIVED_COUNT, SUBMITTED_COUNT, UNDER_REVIEW_COUNT, ACCEPTED_COUNT,
              REJECTED_COUNT, PENDING_SCRUTINY_COUNT, IS_PERMANENTLY_CLOSED
       FROM VW_EP_COURSE_REPORTING
       WHERE PROGRAMME_CODE = :programmeCode
       ORDER BY SR_NO ASC`,
      { programmeCode }
    );

    if (rows.length === 0) {
      const prog = await this.findProgrammeByCode(programmeCode);
      if (!prog) {
        throw new ApiError({
          code: "UNKNOWN_PROGRAMME",
          messageEn: `Unknown programme "${programmeCode}".`,
          messageMr: `अज्ञात कार्यक्रम "${programmeCode}".`,
        });
      }
    }

    return rows.map((r) => ({
      srNo: r.SR_NO,
      courseCode: r.COURSE_CODE,
      slug: r.SLUG,
      courseName: r.COURSE_NAME,
      listedSeatCapacity: r.LISTED_SEAT_CAPACITY,
      approvedApplicationLimit: r.APPROVED_APPLICATION_LIMIT,
      receivedCount: r.RECEIVED_COUNT,
      submittedCount: r.SUBMITTED_COUNT,
      underReviewCount: r.UNDER_REVIEW_COUNT,
      acceptedCount: r.ACCEPTED_COUNT,
      rejectedCount: r.REJECTED_COUNT,
      pendingScrutinyCount: r.PENDING_SCRUTINY_COUNT,
      isPermanentlyClosed: r.IS_PERMANENTLY_CLOSED === 1,
    }));
  }
}
