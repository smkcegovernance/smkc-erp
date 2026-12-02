import type {
  ApplicationDecisionRecord,
  ApplicationDocumentMetadataRecord,
  ApplicationEligibilityResponseRecord,
  ApplicationRecord,
  ApplicationStatusHistoryRecord,
  AuditEventRecord,
  CourseCapacityState,
  CriterionVerificationRecord,
  DocumentVerificationRecord,
  IdempotencyRecord,
} from "@/types/backend";
import type { CourseDetailViewModel } from "@/types/course";
import type { ProgrammeDefinition } from "@/types/programme";

export interface ITransactionContext {
  readonly transactionId: string;
  readonly isTestAdapter: boolean;
}

export interface ITransactionManager {
  runInTransaction<T>(
    operation: (tx: ITransactionContext) => Promise<T>
  ): Promise<T>;
}

export interface IProgrammeRepository {
  listProgrammes(): Promise<readonly ProgrammeDefinition[]>;
  findByCode(programmeCode: string): Promise<ProgrammeDefinition | null>;
  findBySlug(slug: string): Promise<ProgrammeDefinition | null>;
}

export interface ICourseRepository {
  listAllCourses(): Promise<readonly CourseDetailViewModel[]>;
  listByProgramme(
    programmeCode: string
  ): Promise<readonly CourseDetailViewModel[]>;
  findBySlug(slug: string): Promise<CourseDetailViewModel | null>;
  findByCode(courseCode: string): Promise<CourseDetailViewModel | null>;
}

export interface ICapacityRepository {
  getByCourseSlug(
    courseSlug: string,
    tx?: ITransactionContext
  ): Promise<CourseCapacityState | null>;
  listByProgramme(
    programmeCode: string,
    tx?: ITransactionContext
  ): Promise<readonly CourseCapacityState[]>;
  save(
    state: CourseCapacityState,
    tx?: ITransactionContext
  ): Promise<CourseCapacityState>;
}

export interface IReferenceSequenceRepository {
  allocateNextSequence(
    programmeCode: string,
    year: number,
    tx: ITransactionContext
  ): Promise<number>;
}

export interface IIdempotencyRepository {
  findByKey(
    idempotencyKey: string,
    tx?: ITransactionContext
  ): Promise<IdempotencyRecord | null>;
  save(
    record: IdempotencyRecord,
    tx: ITransactionContext
  ): Promise<IdempotencyRecord>;
}

export interface IApplicationRepository {
  findById(
    applicationId: string,
    tx?: ITransactionContext
  ): Promise<ApplicationRecord | null>;
  findByApplicationNumber(
    applicationNumber: string,
    tx?: ITransactionContext
  ): Promise<ApplicationRecord | null>;
  listByProgramme(
    programmeCode?: string,
    tx?: ITransactionContext
  ): Promise<readonly ApplicationRecord[]>;
  insert(
    record: ApplicationRecord,
    tx: ITransactionContext
  ): Promise<ApplicationRecord>;
  update(
    record: ApplicationRecord,
    tx: ITransactionContext
  ): Promise<ApplicationRecord>;
  appendStatusHistory(
    entry: ApplicationStatusHistoryRecord,
    tx: ITransactionContext
  ): Promise<ApplicationStatusHistoryRecord>;
  listStatusHistory(
    applicationId: string,
    tx?: ITransactionContext
  ): Promise<readonly ApplicationStatusHistoryRecord[]>;
}

export interface IEligibilityResponseRepository {
  saveBatch(
    records: readonly ApplicationEligibilityResponseRecord[],
    tx: ITransactionContext
  ): Promise<readonly ApplicationEligibilityResponseRecord[]>;
  listByApplicationId(
    applicationId: string,
    tx?: ITransactionContext
  ): Promise<readonly ApplicationEligibilityResponseRecord[]>;
}

export interface IDocumentMetadataRepository {
  saveBatch(
    records: readonly ApplicationDocumentMetadataRecord[],
    tx: ITransactionContext
  ): Promise<readonly ApplicationDocumentMetadataRecord[]>;
  listByApplicationId(
    applicationId: string,
    tx?: ITransactionContext
  ): Promise<readonly ApplicationDocumentMetadataRecord[]>;
  updateVerificationStatus(
    applicationId: string,
    documentRequirementId: string,
    verificationStatus: ApplicationDocumentMetadataRecord["verificationStatus"],
    tx: ITransactionContext
  ): Promise<void>;
}

export interface IScrutinyRepository {
  saveCriterionVerifications(
    records: readonly CriterionVerificationRecord[],
    tx: ITransactionContext
  ): Promise<void>;
  listCriterionVerifications(
    applicationId: string,
    tx?: ITransactionContext
  ): Promise<readonly CriterionVerificationRecord[]>;
  upsertCriterionVerification(
    record: CriterionVerificationRecord,
    tx: ITransactionContext
  ): Promise<CriterionVerificationRecord>;
  saveDocumentVerifications(
    records: readonly DocumentVerificationRecord[],
    tx: ITransactionContext
  ): Promise<void>;
  listDocumentVerifications(
    applicationId: string,
    tx?: ITransactionContext
  ): Promise<readonly DocumentVerificationRecord[]>;
  upsertDocumentVerification(
    record: DocumentVerificationRecord,
    tx: ITransactionContext
  ): Promise<DocumentVerificationRecord>;
}

export interface IDecisionRepository {
  saveDecision(
    record: ApplicationDecisionRecord,
    tx: ITransactionContext
  ): Promise<ApplicationDecisionRecord>;
  findByApplicationId(
    applicationId: string,
    tx?: ITransactionContext
  ): Promise<ApplicationDecisionRecord | null>;
}

export interface IAuditRepository {
  append(
    event: AuditEventRecord,
    tx: ITransactionContext
  ): Promise<AuditEventRecord>;
  listByEntity(
    entityId: string
  ): Promise<readonly AuditEventRecord[]>;
  listAll(): Promise<readonly AuditEventRecord[]>;
}

export interface IBackendRepositories {
  readonly isSyntheticAdapter: boolean;
  readonly transactions: ITransactionManager;
  readonly programmes: IProgrammeRepository;
  readonly courses: ICourseRepository;
  readonly capacity: ICapacityRepository;
  readonly sequences: IReferenceSequenceRepository;
  readonly idempotency: IIdempotencyRepository;
  readonly applications: IApplicationRepository;
  readonly eligibilityResponses: IEligibilityResponseRepository;
  readonly documents: IDocumentMetadataRepository;
  readonly scrutiny: IScrutinyRepository;
  readonly decisions: IDecisionRepository;
  readonly audit: IAuditRepository;
}
