import "server-only";
import { randomUUID } from "node:crypto";
import { normalizeApplicationReferenceInput } from "@/config/application-status.config";
import {
  MAX_VERIFICATION_REMARK_LENGTH,
  getAllowedCriterionVerificationStatuses,
  getAllowedDocumentVerificationStatuses,
  isScrutinyTransitionAllowed,
} from "@/lib/admin/scrutiny-logic";
import { BackendError } from "@/lib/backend/errors";
import type { IBackendRepositories } from "@/repositories/interfaces";
import type { AuditService } from "@/services/audit.service";
import type {
  ActorContext,
  CriterionVerificationRecord,
  DepartmentalPolicyConfig,
  DocumentVerificationRecord,
  ScrutinyRecord,
} from "@/types/backend";
import type {
  ScrutinySummaryCounts,
  VerificationStatusCode,
} from "@/types/scrutiny";

function assertTrustedSyntheticOfficer(actor: ActorContext | null | undefined): asserts actor is ActorContext {
  if (
    !actor ||
    actor.actorType !== "SYNTHETIC_OFFICER" ||
    actor.role !== "SYNTHETIC_SCRUTINY_OFFICER" ||
    !actor.isSyntheticTestActor ||
    !actor.actorId.trim()
  ) {
    throw new BackendError({
      code: "UNAUTHORIZED_OPERATION",
      messageEn: "A trusted server-side administrative actor context is required.",
      messageMr: "या प्रक्रियेसाठी अधिकृत सर्व्हर प्रशासकीय अधिकारी संदर्भ आवश्यक आहे.",
    });
  }
}

function computeSummaryCounts(
  criterionVerifications: readonly CriterionVerificationRecord[],
  documentVerifications: readonly DocumentVerificationRecord[],
  declarationAccepted: boolean
): ScrutinySummaryCounts {
  let verifiedCriteria = 0;
  let pendingCriteria = 0;
  let discrepancyCriteria = 0;
  let notApplicableCriteria = 0;
  let remarksCount = 0;

  for (const item of criterionVerifications) {
    if (item.remarks.trim().length > 0) remarksCount += 1;
    switch (item.verificationStatus) {
      case "VERIFIED":
        verifiedCriteria += 1;
        break;
      case "PENDING":
        pendingCriteria += 1;
        break;
      case "DISCREPANCY":
        discrepancyCriteria += 1;
        break;
      case "NOT_APPLICABLE":
        notApplicableCriteria += 1;
        break;
    }
  }

  let verifiedDocuments = 0;
  let pendingDocuments = 0;
  let discrepancyDocuments = 0;
  let notApplicableDocuments = 0;

  for (const item of documentVerifications) {
    if (item.remarks.trim().length > 0) remarksCount += 1;
    switch (item.verificationStatus) {
      case "VERIFIED":
        verifiedDocuments += 1;
        break;
      case "PENDING":
        pendingDocuments += 1;
        break;
      case "DISCREPANCY":
        discrepancyDocuments += 1;
        break;
      case "NOT_APPLICABLE":
        notApplicableDocuments += 1;
        break;
    }
  }

  return {
    totalApplicableCriteria: criterionVerifications.length - notApplicableCriteria,
    verifiedCriteria,
    pendingCriteria,
    discrepancyCriteria,
    notApplicableCriteria,
    applicableDocuments: documentVerifications.length - notApplicableDocuments,
    verifiedDocuments,
    pendingDocuments,
    discrepancyDocuments,
    notApplicableDocuments,
    remarksCount,
    declarationAccepted,
    outstandingCount:
      pendingCriteria +
      discrepancyCriteria +
      pendingDocuments +
      discrepancyDocuments,
  };
}

/**
 * Server-side application scrutiny service.
 *
 * - Keeps verification statuses (`PENDING`/`VERIFIED`/`DISCREPANCY`/`NOT_APPLICABLE`)
 *   strictly separate from overall application status (`SUBMITTED`/`UNDER_REVIEW`/`ACCEPTED`/`REJECTED`).
 * - Protects finalized (`ACCEPTED`/`REJECTED`) applications from verification edits.
 */
export class ScrutinyService {
  private readonly repos: IBackendRepositories;
  private readonly policy: DepartmentalPolicyConfig;
  private readonly auditService: AuditService;

  constructor(
    repos: IBackendRepositories,
    policy: DepartmentalPolicyConfig,
    auditService: AuditService
  ) {
    this.repos = repos;
    this.policy = policy;
    this.auditService = auditService;
  }

  async getScrutinyRecord(applicationNumber: string): Promise<ScrutinyRecord> {
    const normalized = normalizeApplicationReferenceInput(applicationNumber);
    const app = await this.repos.applications.findByApplicationNumber(normalized);
    if (!app) {
      throw new BackendError({
        code: "INVALID_APPLICATION_REFERENCE",
        messageEn: `Application "${normalized}" not found.`,
        messageMr: `अर्ज "${normalized}" सापडला नाही.`,
      });
    }

    const [
      courseCapacity,
      criterionResponses,
      criterionVerifications,
      documentMetadata,
      documentVerifications,
      statusHistory,
      decisionRecord,
    ] = await Promise.all([
      this.repos.capacity.getByCourseSlug(app.courseSlug),
      this.repos.eligibilityResponses.listByApplicationId(app.applicationId),
      this.repos.scrutiny.listCriterionVerifications(app.applicationId),
      this.repos.documents.listByApplicationId(app.applicationId),
      this.repos.scrutiny.listDocumentVerifications(app.applicationId),
      this.repos.applications.listStatusHistory(app.applicationId),
      this.repos.decisions.findByApplicationId(app.applicationId),
    ]);

    if (!courseCapacity) {
      throw new BackendError({
        code: "REPOSITORY_FAILURE",
        messageEn: `Missing capacity record for "${app.courseSlug}".`,
        messageMr: `अभ्यासक्रम "${app.courseSlug}" साठी क्षमता नोंद सापडली नाही.`,
      });
    }

    return {
      application: app,
      courseCapacity,
      criterionResponses,
      criterionVerifications,
      documentMetadata,
      documentVerifications,
      statusHistory,
      decisionRecord,
      summary: computeSummaryCounts(
        criterionVerifications,
        documentVerifications,
        app.applicant.declarationAccepted
      ),
    };
  }

  async startScrutiny(
    applicationNumber: string,
    actor: ActorContext
  ): Promise<ScrutinyRecord> {
    if (!this.policy.adminDecisionsEnabled) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        messageEn: "Administrative scrutiny actions are disabled in this policy mode.",
        messageMr: "या धोरण मोडमध्ये प्रशासकीय तपासणी प्रक्रिया बंद आहे.",
      });
    }
    assertTrustedSyntheticOfficer(actor);

    const normalized = normalizeApplicationReferenceInput(applicationNumber);
    await this.repos.transactions.runInTransaction(async (tx) => {
      const app = await this.repos.applications.findByApplicationNumber(normalized, tx);
      if (!app) {
        throw new BackendError({
          code: "INVALID_APPLICATION_REFERENCE",
          messageEn: `Application "${normalized}" not found.`,
          messageMr: `अर्ज "${normalized}" सापडला नाही.`,
        });
      }

      if (!isScrutinyTransitionAllowed(app.status, "START_SCRUTINY")) {
        throw new BackendError({
          code: "INVALID_STATUS_TRANSITION",
          messageEn: `Cannot start scrutiny from status "${app.status}".`,
          messageMr: `"${app.status}" स्थितीवरून तपासणी सुरू करता येत नाही.`,
        });
      }

      const nowIso = new Date().toISOString();
      const updated = {
        ...app,
        status: "UNDER_REVIEW" as const,
        updatedAtIso: nowIso,
      };
      await this.repos.applications.update(updated, tx);

      await this.repos.applications.appendStatusHistory(
        {
          historyId: `hist-${app.applicationId}-${randomUUID()}`,
          applicationId: app.applicationId,
          applicationNumber: app.applicationNumber,
          previousStatus: app.status,
          newStatus: "UNDER_REVIEW",
          actorId: actor.actorId,
          actorLabelMr: actor.displayLabelMr,
          actorLabelEn: actor.displayLabelEn,
          reasonMr: null,
          reasonEn: null,
          occurredAtIso: nowIso,
        },
        tx
      );

      await this.auditService.recordEvent(
        {
          entityType: "SCRUTINY",
          entityId: app.applicationId,
          actionType: "SCRUTINY_STARTED",
          previousState: "SUBMITTED",
          newState: "UNDER_REVIEW",
          actor,
          correlationId: randomUUID(),
          occurredAtIso: nowIso,
        },
        tx
      );
    });

    return this.getScrutinyRecord(normalized);
  }

  async updateCriterionVerification(
    applicationNumber: string,
    criterionId: string,
    verificationStatus: VerificationStatusCode,
    remarks: string,
    actor: ActorContext
  ): Promise<ScrutinyRecord> {
    if (!this.policy.adminDecisionsEnabled) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        messageEn: "Administrative scrutiny actions are disabled in this policy mode.",
        messageMr: "या धोरण मोडमध्ये प्रशासकीय तपासणी प्रक्रिया बंद आहे.",
      });
    }
    assertTrustedSyntheticOfficer(actor);

    const normalized = normalizeApplicationReferenceInput(applicationNumber);
    const trimmedRemarks = remarks.trim();
    if (trimmedRemarks.length > MAX_VERIFICATION_REMARK_LENGTH) {
      throw new BackendError({
        code: "VALIDATION_FAILED",
        messageEn: `Remarks must not exceed ${MAX_VERIFICATION_REMARK_LENGTH} characters.`,
        messageMr: `शेरा कमाल ${MAX_VERIFICATION_REMARK_LENGTH} अक्षरांपर्यंत असावा.`,
      });
    }

    await this.repos.transactions.runInTransaction(async (tx) => {
      const app = await this.repos.applications.findByApplicationNumber(normalized, tx);
      if (!app) {
        throw new BackendError({
          code: "INVALID_APPLICATION_REFERENCE",
          messageEn: `Application "${normalized}" not found.`,
          messageMr: `अर्ज "${normalized}" सापडला नाही.`,
        });
      }

      if (app.status === "ACCEPTED" || app.status === "REJECTED") {
        throw new BackendError({
          code: "INVALID_STATUS_TRANSITION",
          messageEn: `Cannot modify scrutiny verification on finalized application (${app.status}).`,
          messageMr: `अंतिम निर्णय झालेल्या अर्जाची (${app.status}) तपासणी बदलता येत नाही.`,
        });
      }

      const existing = await this.repos.scrutiny.listCriterionVerifications(
        app.applicationId,
        tx
      );
      const target = existing.find((c) => c.criterionId === criterionId);
      if (!target) {
        throw new BackendError({
          code: "VALIDATION_FAILED",
          messageEn: `Criterion "${criterionId}" does not belong to application "${normalized}".`,
          messageMr: `पात्रता निकष "${criterionId}" हा अर्ज "${normalized}" शी संबंधित नाही.`,
        });
      }

      const allowed = getAllowedCriterionVerificationStatuses(
        target.requirementClassification
      );
      if (!allowed.includes(verificationStatus)) {
        throw new BackendError({
          code: "VALIDATION_FAILED",
          messageEn: `Verification status "${verificationStatus}" is not allowed for classification "${target.requirementClassification}".`,
          messageMr: `"${verificationStatus}" ही तपासणी स्थिती या निकषासाठी अनुज्ञेय नाही.`,
        });
      }

      const nowIso = new Date().toISOString();
      await this.repos.scrutiny.upsertCriterionVerification(
        {
          ...target,
          verificationStatus,
          remarks: trimmedRemarks,
          updatedByActorId: actor.actorId,
          updatedAtIso: nowIso,
        },
        tx
      );

      await this.auditService.recordEvent(
        {
          entityType: "SCRUTINY",
          entityId: app.applicationId,
          actionType: "ELIGIBILITY_VERIFIED",
          previousState: target.verificationStatus,
          newState: verificationStatus,
          actor,
          correlationId: randomUUID(),
          remarks: trimmedRemarks || null,
          occurredAtIso: nowIso,
        },
        tx
      );
    });

    return this.getScrutinyRecord(normalized);
  }

  async updateDocumentVerification(
    applicationNumber: string,
    documentRequirementId: string,
    verificationStatus: VerificationStatusCode,
    remarks: string,
    actor: ActorContext
  ): Promise<ScrutinyRecord> {
    if (!this.policy.adminDecisionsEnabled) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        messageEn: "Administrative scrutiny actions are disabled in this policy mode.",
        messageMr: "या धोरण मोडमध्ये प्रशासकीय तपासणी प्रक्रिया बंद आहे.",
      });
    }
    assertTrustedSyntheticOfficer(actor);

    const normalized = normalizeApplicationReferenceInput(applicationNumber);
    const trimmedRemarks = remarks.trim();
    if (trimmedRemarks.length > MAX_VERIFICATION_REMARK_LENGTH) {
      throw new BackendError({
        code: "VALIDATION_FAILED",
        messageEn: `Remarks must not exceed ${MAX_VERIFICATION_REMARK_LENGTH} characters.`,
        messageMr: `शेरा कमाल ${MAX_VERIFICATION_REMARK_LENGTH} अक्षरांपर्यंत असावा.`,
      });
    }

    await this.repos.transactions.runInTransaction(async (tx) => {
      const app = await this.repos.applications.findByApplicationNumber(normalized, tx);
      if (!app) {
        throw new BackendError({
          code: "INVALID_APPLICATION_REFERENCE",
          messageEn: `Application "${normalized}" not found.`,
          messageMr: `अर्ज "${normalized}" सापडला नाही.`,
        });
      }

      if (app.status === "ACCEPTED" || app.status === "REJECTED") {
        throw new BackendError({
          code: "INVALID_STATUS_TRANSITION",
          messageEn: `Cannot modify document verification on finalized application (${app.status}).`,
          messageMr: `अंतिम निर्णय झालेल्या अर्जाची (${app.status}) कागदपत्र तपासणी बदलता येत नाही.`,
        });
      }

      const existing = await this.repos.scrutiny.listDocumentVerifications(
        app.applicationId,
        tx
      );
      const target = existing.find(
        (d) => d.documentRequirementId === documentRequirementId
      );
      if (!target) {
        throw new BackendError({
          code: "VALIDATION_FAILED",
          messageEn: `Document requirement "${documentRequirementId}" does not belong to application "${normalized}".`,
          messageMr: `दस्तऐवज "${documentRequirementId}" हा अर्ज "${normalized}" शी संबंधित नाही.`,
        });
      }

      const allowed = getAllowedDocumentVerificationStatuses(
        target.requirementStatus
      );
      if (!allowed.includes(verificationStatus)) {
        throw new BackendError({
          code: "VALIDATION_FAILED",
          messageEn: `Verification status "${verificationStatus}" is not allowed for document status "${target.requirementStatus}".`,
          messageMr: `"${verificationStatus}" ही तपासणी स्थिती या दस्तऐवजासाठी अनुज्ञेय नाही.`,
        });
      }

      const nowIso = new Date().toISOString();
      await this.repos.scrutiny.upsertDocumentVerification(
        {
          ...target,
          verificationStatus,
          remarks: trimmedRemarks,
          updatedByActorId: actor.actorId,
          updatedAtIso: nowIso,
        },
        tx
      );

      await this.repos.documents.updateVerificationStatus(
        app.applicationId,
        documentRequirementId,
        verificationStatus,
        tx
      );

      await this.auditService.recordEvent(
        {
          entityType: "SCRUTINY",
          entityId: app.applicationId,
          actionType: "DOCUMENT_VERIFIED",
          previousState: target.verificationStatus,
          newState: verificationStatus,
          actor,
          correlationId: randomUUID(),
          remarks: trimmedRemarks || null,
          occurredAtIso: nowIso,
        },
        tx
      );
    });

    return this.getScrutinyRecord(normalized);
  }
}
