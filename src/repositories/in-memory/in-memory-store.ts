import "server-only";
import { CONFIGURED_PROGRAMMES } from "@/config/programme.config";
import { getAllCourseDetails } from "@/lib/courses/course-detail";
import type {
  IApplicationRepository,
  IAuditRepository,
  IBackendRepositories,
  ICapacityRepository,
  ICourseRepository,
  IDecisionRepository,
  IDocumentMetadataRepository,
  IEligibilityResponseRepository,
  IIdempotencyRepository,
  IProgrammeRepository,
  IReferenceSequenceRepository,
  IScrutinyRepository,
  ITransactionContext,
  ITransactionManager,
} from "@/repositories/interfaces";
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

interface InMemoryStoreState {
  capacitiesBySlug: Map<string, CourseCapacityState>;
  sequencesByScope: Map<string, number>;
  idempotencyByKey: Map<string, IdempotencyRecord>;
  applicationsById: Map<string, ApplicationRecord>;
  applicationIdByNumber: Map<string, string>;
  statusHistoryByAppId: Map<string, ApplicationStatusHistoryRecord[]>;
  eligibilityByAppId: Map<string, ApplicationEligibilityResponseRecord[]>;
  documentsByAppId: Map<string, ApplicationDocumentMetadataRecord[]>;
  criterionVerificationsByAppId: Map<string, CriterionVerificationRecord[]>;
  documentVerificationsByAppId: Map<string, DocumentVerificationRecord[]>;
  decisionsByAppId: Map<string, ApplicationDecisionRecord>;
  auditEvents: AuditEventRecord[];
}

function cloneState(state: InMemoryStoreState): InMemoryStoreState {
  return structuredClone(state);
}

export interface InMemoryRepositoryOptions {
  /** Override per-course application limit in synthetic test environments only. */
  testLimitBySlug?: Record<string, number>;
  /** Optional fault-injection hook for testing atomic transaction rollback. */
  onBeforeCommitOrStep?: (stepName: string) => void;
}

/**
 * Isolated in-memory repository and transaction manager for automated Phase 2
 * backend testing and development-only simulation.
 *
 * IMPORTANT:
 * - Never treat this adapter as a production database.
 * - Actual Oracle transaction isolation, `SELECT ... FOR UPDATE` row locking,
 *   and durable rollback belong strictly to Phase 4.
 */
export function createInMemoryBackendRepositories(
  options: InMemoryRepositoryOptions = {}
): IBackendRepositories & {
  __inspectAuditEvents: () => readonly AuditEventRecord[];
  __triggerStepHook: (stepName: string) => void;
} {
  const programmes: readonly ProgrammeDefinition[] = CONFIGURED_PROGRAMMES;
  const courses: readonly CourseDetailViewModel[] = getAllCourseDetails();

  const initialCapacities = new Map<string, CourseCapacityState>();
  const nowIso = new Date().toISOString();

  for (const course of courses) {
    const overrideLimit = options.testLimitBySlug?.[course.slug];
    const approvedApplicationLimit =
      typeof overrideLimit === "number" ? overrideLimit : course.applicationLimit;

    initialCapacities.set(course.slug, {
      courseCode: course.courseCode,
      programmeCode: course.programmeCode,
      slug: course.slug,
      listedSeatCapacity: course.seatCapacity,
      approvedApplicationLimit,
      limitApprovalStatus:
        typeof overrideLimit === "number"
          ? "synthetic_test_equivalent"
          : "pending_departmental_decision",
      receivedCount: 0,
      acceptedCount: 0,
      rejectedCount: 0,
      pendingScrutinyCount: 0,
      isPermanentlyClosed: approvedApplicationLimit <= 0,
      closedAtIso: approvedApplicationLimit <= 0 ? nowIso : null,
      updatedAtIso: nowIso,
    });
  }

  let state: InMemoryStoreState = {
    capacitiesBySlug: initialCapacities,
    sequencesByScope: new Map<string, number>(),
    idempotencyByKey: new Map<string, IdempotencyRecord>(),
    applicationsById: new Map<string, ApplicationRecord>(),
    applicationIdByNumber: new Map<string, string>(),
    statusHistoryByAppId: new Map<string, ApplicationStatusHistoryRecord[]>(),
    eligibilityByAppId: new Map<string, ApplicationEligibilityResponseRecord[]>(),
    documentsByAppId: new Map<string, ApplicationDocumentMetadataRecord[]>(),
    criterionVerificationsByAppId: new Map<string, CriterionVerificationRecord[]>(),
    documentVerificationsByAppId: new Map<string, DocumentVerificationRecord[]>(),
    decisionsByAppId: new Map<string, ApplicationDecisionRecord>(),
    auditEvents: [],
  };

  let txQueue: Promise<void> = Promise.resolve();
  let txCounter = 0;

  const transactions: ITransactionManager = {
    async runInTransaction<T>(
      operation: (tx: ITransactionContext) => Promise<T>
    ): Promise<T> {
      const prev = txQueue;
      let release!: () => void;
      txQueue = new Promise<void>((resolve) => {
        release = resolve;
      });

      await prev;
      const snapshot = cloneState(state);
      txCounter += 1;
      const tx: ITransactionContext = {
        transactionId: `mem-tx-${txCounter}`,
        isTestAdapter: true,
      };

      try {
        const result = await operation(tx);
        return result;
      } catch (error) {
        state = snapshot;
        throw error;
      } finally {
        release();
      }
    },
  };

  const programmeRepo: IProgrammeRepository = {
    async listProgrammes() {
      return [...programmes];
    },
    async findByCode(programmeCode: string) {
      return (
        programmes.find((p) => p.programmeCode === programmeCode) ?? null
      );
    },
    async findBySlug(slug: string) {
      return programmes.find((p) => p.slug === slug) ?? null;
    },
  };

  const courseRepo: ICourseRepository = {
    async listAllCourses() {
      return [...courses];
    },
    async listByProgramme(programmeCode: string) {
      return courses.filter((c) => c.programmeCode === programmeCode);
    },
    async findBySlug(slug: string) {
      return courses.find((c) => c.slug === slug) ?? null;
    },
    async findByCode(courseCode: string) {
      return courses.find((c) => c.courseCode === courseCode) ?? null;
    },
  };

  const capacityRepo: ICapacityRepository = {
    async getByCourseSlug(courseSlug: string) {
      const cap = state.capacitiesBySlug.get(courseSlug);
      return cap ? structuredClone(cap) : null;
    },
    async listByProgramme(programmeCode: string) {
      return [...state.capacitiesBySlug.values()]
        .filter((c) => c.programmeCode === programmeCode)
        .map((c) => structuredClone(c));
    },
    async save(cap: CourseCapacityState) {
      options.onBeforeCommitOrStep?.("capacity.save");
      const copy = structuredClone(cap);
      state.capacitiesBySlug.set(copy.slug, copy);
      return structuredClone(copy);
    },
  };

  const sequenceRepo: IReferenceSequenceRepository = {
    async allocateNextSequence(programmeCode: string, year: number) {
      options.onBeforeCommitOrStep?.("sequence.allocate");
      const key = `${programmeCode}:${year}`;
      const next = (state.sequencesByScope.get(key) ?? 0) + 1;
      state.sequencesByScope.set(key, next);
      return next;
    },
  };

  const idempotencyRepo: IIdempotencyRepository = {
    async findByKey(idempotencyKey: string) {
      const rec = state.idempotencyByKey.get(idempotencyKey);
      return rec ? structuredClone(rec) : null;
    },
    async save(record: IdempotencyRecord) {
      options.onBeforeCommitOrStep?.("idempotency.save");
      const copy = structuredClone(record);
      state.idempotencyByKey.set(copy.idempotencyKey, copy);
      return structuredClone(copy);
    },
  };

  const applicationRepo: IApplicationRepository = {
    async findById(applicationId: string) {
      const rec = state.applicationsById.get(applicationId);
      return rec ? structuredClone(rec) : null;
    },
    async findByApplicationNumber(applicationNumber: string) {
      const id = state.applicationIdByNumber.get(applicationNumber);
      if (!id) return null;
      const rec = state.applicationsById.get(id);
      return rec ? structuredClone(rec) : null;
    },
    async listByProgramme(programmeCode?: string) {
      const all = [...state.applicationsById.values()];
      const filtered = programmeCode
        ? all.filter((a) => a.programmeCode === programmeCode)
        : all;
      return filtered.map((a) => structuredClone(a));
    },
    async insert(record: ApplicationRecord) {
      options.onBeforeCommitOrStep?.("application.insert");
      const copy = structuredClone(record);
      state.applicationsById.set(copy.applicationId, copy);
      state.applicationIdByNumber.set(copy.applicationNumber, copy.applicationId);
      return structuredClone(copy);
    },
    async update(record: ApplicationRecord) {
      options.onBeforeCommitOrStep?.("application.update");
      const copy = structuredClone(record);
      state.applicationsById.set(copy.applicationId, copy);
      return structuredClone(copy);
    },
    async appendStatusHistory(entry: ApplicationStatusHistoryRecord) {
      options.onBeforeCommitOrStep?.("statusHistory.append");
      const list = state.statusHistoryByAppId.get(entry.applicationId) ?? [];
      list.push(structuredClone(entry));
      state.statusHistoryByAppId.set(entry.applicationId, list);
      return structuredClone(entry);
    },
    async listStatusHistory(applicationId: string) {
      const list = state.statusHistoryByAppId.get(applicationId) ?? [];
      return structuredClone(list);
    },
  };

  const eligibilityRepo: IEligibilityResponseRepository = {
    async saveBatch(records: readonly ApplicationEligibilityResponseRecord[]) {
      options.onBeforeCommitOrStep?.("eligibility.saveBatch");
      if (records.length === 0) return [];
      const appId = records[0]!.applicationId;
      state.eligibilityByAppId.set(appId, structuredClone([...records]));
      return structuredClone([...records]);
    },
    async listByApplicationId(applicationId: string) {
      return structuredClone(state.eligibilityByAppId.get(applicationId) ?? []);
    },
  };

  const documentRepo: IDocumentMetadataRepository = {
    async saveBatch(records: readonly ApplicationDocumentMetadataRecord[]) {
      options.onBeforeCommitOrStep?.("documents.saveBatch");
      if (records.length === 0) return [];
      const appId = records[0]!.applicationId;
      state.documentsByAppId.set(appId, structuredClone([...records]));
      return structuredClone([...records]);
    },
    async listByApplicationId(applicationId: string) {
      return structuredClone(state.documentsByAppId.get(applicationId) ?? []);
    },
    async updateVerificationStatus(
      applicationId: string,
      documentRequirementId: string,
      verificationStatus: ApplicationDocumentMetadataRecord["verificationStatus"]
    ) {
      const list = state.documentsByAppId.get(applicationId) ?? [];
      for (const doc of list) {
        if (doc.documentRequirementId === documentRequirementId) {
          doc.verificationStatus = verificationStatus;
        }
      }
    },
  };

  const scrutinyRepo: IScrutinyRepository = {
    async saveCriterionVerifications(
      records: readonly CriterionVerificationRecord[]
    ) {
      if (records.length === 0) return;
      const appId = records[0]!.applicationId;
      state.criterionVerificationsByAppId.set(
        appId,
        structuredClone([...records])
      );
    },
    async listCriterionVerifications(applicationId: string) {
      return structuredClone(
        state.criterionVerificationsByAppId.get(applicationId) ?? []
      );
    },
    async upsertCriterionVerification(record: CriterionVerificationRecord) {
      const list =
        state.criterionVerificationsByAppId.get(record.applicationId) ?? [];
      const idx = list.findIndex((i) => i.criterionId === record.criterionId);
      const copy = structuredClone(record);
      if (idx >= 0) {
        list[idx] = copy;
      } else {
        list.push(copy);
      }
      state.criterionVerificationsByAppId.set(record.applicationId, list);
      return structuredClone(copy);
    },
    async saveDocumentVerifications(
      records: readonly DocumentVerificationRecord[]
    ) {
      if (records.length === 0) return;
      const appId = records[0]!.applicationId;
      state.documentVerificationsByAppId.set(
        appId,
        structuredClone([...records])
      );
    },
    async listDocumentVerifications(applicationId: string) {
      return structuredClone(
        state.documentVerificationsByAppId.get(applicationId) ?? []
      );
    },
    async upsertDocumentVerification(record: DocumentVerificationRecord) {
      const list =
        state.documentVerificationsByAppId.get(record.applicationId) ?? [];
      const idx = list.findIndex(
        (i) => i.documentRequirementId === record.documentRequirementId
      );
      const copy = structuredClone(record);
      if (idx >= 0) {
        list[idx] = copy;
      } else {
        list.push(copy);
      }
      state.documentVerificationsByAppId.set(record.applicationId, list);
      return structuredClone(copy);
    },
  };

  const decisionRepo: IDecisionRepository = {
    async saveDecision(record: ApplicationDecisionRecord) {
      options.onBeforeCommitOrStep?.("decision.save");
      const copy = structuredClone(record);
      state.decisionsByAppId.set(copy.applicationId, copy);
      return structuredClone(copy);
    },
    async findByApplicationId(applicationId: string) {
      const rec = state.decisionsByAppId.get(applicationId);
      return rec ? structuredClone(rec) : null;
    },
  };

  const auditRepo: IAuditRepository = {
    async append(event: AuditEventRecord) {
      options.onBeforeCommitOrStep?.("audit.append");
      const copy = structuredClone(event);
      state.auditEvents.push(copy);
      return structuredClone(copy);
    },
    async listByEntity(entityId: string) {
      return structuredClone(
        state.auditEvents.filter((e) => e.entityId === entityId)
      );
    },
    async listAll() {
      return structuredClone(state.auditEvents);
    },
  };

  return {
    isSyntheticAdapter: true,
    transactions,
    programmes: programmeRepo,
    courses: courseRepo,
    capacity: capacityRepo,
    sequences: sequenceRepo,
    idempotency: idempotencyRepo,
    applications: applicationRepo,
    eligibilityResponses: eligibilityRepo,
    documents: documentRepo,
    scrutiny: scrutinyRepo,
    decisions: decisionRepo,
    audit: auditRepo,
    __inspectAuditEvents: () => structuredClone(state.auditEvents),
    __triggerStepHook: (stepName: string) => {
      options.onBeforeCommitOrStep?.(stepName);
    },
  };
}
