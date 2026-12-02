import "server-only";
import { randomUUID } from "node:crypto";
import { normalizeApplicationReferenceInput } from "@/config/application-status.config";
import {
  isScrutinyTransitionAllowed,
  validateRejectionReason,
} from "@/lib/admin/scrutiny-logic";
import { BackendError } from "@/lib/backend/errors";
import type { IBackendRepositories } from "@/repositories/interfaces";
import type { AuditService } from "@/services/audit.service";
import type { CapacityService } from "@/services/capacity.service";
import type {
  ActorContext,
  ApplicationDecisionRecord,
  DepartmentalPolicyConfig,
} from "@/types/backend";

function assertTrustedOfficer(actor: ActorContext | null | undefined): asserts actor is ActorContext {
  if (
    !actor ||
    actor.actorType !== "SYNTHETIC_OFFICER" ||
    actor.role !== "SYNTHETIC_SCRUTINY_OFFICER" ||
    !actor.isSyntheticTestActor ||
    !actor.actorId.trim()
  ) {
    throw new BackendError({
      code: "UNAUTHORIZED_OPERATION",
      messageEn: "A trusted administrative actor context is required for decision processing.",
      messageMr: "अर्ज निर्णयासाठी अधिकृत सर्व्हर प्रशासकीय अधिकारी संदर्भ आवश्यक आहे.",
    });
  }
}

/**
 * Controlled server-side acceptance and rejection decision service.
 *
 * - Enforces UNDER_REVIEW -> ACCEPTED | REJECTED transitions and prevents repeated decisions.
 * - Enforces BR-08 mandatory non-whitespace rejection reason on rejection.
 * - Preserves received application counts and permanently closed registration (BR-03, BR-04).
 */
export class DecisionService {
  private readonly repos: IBackendRepositories;
  private readonly policy: DepartmentalPolicyConfig;
  private readonly capacityService: CapacityService;
  private readonly auditService: AuditService;

  constructor(
    repos: IBackendRepositories,
    policy: DepartmentalPolicyConfig,
    capacityService: CapacityService,
    auditService: AuditService
  ) {
    this.repos = repos;
    this.policy = policy;
    this.capacityService = capacityService;
    this.auditService = auditService;
  }

  async acceptApplication(
    applicationNumber: string,
    actor: ActorContext
  ): Promise<ApplicationDecisionRecord> {
    if (!this.policy.adminDecisionsEnabled) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        messageEn: "Administrative decisions are disabled until Phase 3/departmental approvals.",
        messageMr: "विभागीय मंजुरी व सुरक्षा टप्प्यापर्यंत प्रशासकीय निर्णय प्रक्रिया बंद आहे.",
      });
    }
    assertTrustedOfficer(actor);

    const normalized = normalizeApplicationReferenceInput(applicationNumber);

    return this.repos.transactions.runInTransaction(async (tx) => {
      const app = await this.repos.applications.findByApplicationNumber(normalized, tx);
      if (!app) {
        throw new BackendError({
          code: "INVALID_APPLICATION_REFERENCE",
          messageEn: `Application "${normalized}" not found.`,
          messageMr: `अर्ज "${normalized}" सापडला नाही.`,
        });
      }

      if (!isScrutinyTransitionAllowed(app.status, "ACCEPT")) {
        throw new BackendError({
          code: "INVALID_STATUS_TRANSITION",
          messageEn: `Cannot accept application in status "${app.status}". Application must be UNDER_REVIEW and not finalized.`,
          messageMr: `"${app.status}" स्थितीतील अर्ज मंजूर करता येत नाही.`,
        });
      }

      if (!this.policy.rules.verificationCompletenessRequirement.value.allowAcceptWithPendingItemsInTest) {
        const [critVer, docVer] = await Promise.all([
          this.repos.scrutiny.listCriterionVerifications(app.applicationId, tx),
          this.repos.scrutiny.listDocumentVerifications(app.applicationId, tx),
        ]);
        const hasPending =
          critVer.some((c) => c.verificationStatus === "PENDING") ||
          docVer.some((d) => d.verificationStatus === "PENDING");
        if (hasPending) {
          throw new BackendError({
            code: "UNRESOLVED_MANDATORY_POLICY",
            messageEn:
              "Acceptance with pending verification items is disallowed under the active policy.",
            messageMr:
              "प्रलंबित तपासणी बाबी असताना अर्ज मंजूर करण्याची परवानगी सध्याच्या धोरणात नाही.",
          });
        }
      }

      const nowIso = new Date().toISOString();
      const updatedCap = await this.capacityService.recordDecisionOutcome(
        app.courseSlug,
        "ACCEPTED",
        tx
      );

      await this.repos.applications.update(
        {
          ...app,
          status: "ACCEPTED",
          decisionAtIso: nowIso,
          updatedAtIso: nowIso,
        },
        tx
      );

      const decisionRecord: ApplicationDecisionRecord = {
        decisionId: `dec-${app.applicationId}-${randomUUID()}`,
        applicationId: app.applicationId,
        applicationNumber: app.applicationNumber,
        decision: "ACCEPTED",
        rejectionReasonMr: null,
        rejectionReasonEn: null,
        decidedByActorId: actor.actorId,
        decidedByLabelMr: actor.displayLabelMr,
        decidedByLabelEn: actor.displayLabelEn,
        decidedAtIso: nowIso,
        capacityPreservedReceivedCount: updatedCap.receivedCount,
      };

      await this.repos.decisions.saveDecision(decisionRecord, tx);

      await this.repos.applications.appendStatusHistory(
        {
          historyId: `hist-${app.applicationId}-${randomUUID()}`,
          applicationId: app.applicationId,
          applicationNumber: app.applicationNumber,
          previousStatus: app.status,
          newStatus: "ACCEPTED",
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
          entityType: "APPLICATION",
          entityId: app.applicationId,
          actionType: "APPLICATION_ACCEPTED",
          previousState: app.status,
          newState: "ACCEPTED",
          actor,
          correlationId: randomUUID(),
          occurredAtIso: nowIso,
        },
        tx
      );

      return decisionRecord;
    });
  }

  async rejectApplication(
    applicationNumber: string,
    rejectionReason: string,
    actor: ActorContext
  ): Promise<ApplicationDecisionRecord> {
    if (!this.policy.adminDecisionsEnabled) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        messageEn: "Administrative decisions are disabled until Phase 3/departmental approvals.",
        messageMr: "विभागीय मंजुरी व सुरक्षा टप्प्यापर्यंत प्रशासकीय निर्णय प्रक्रिया बंद आहे.",
      });
    }
    assertTrustedOfficer(actor);

    const reasonCheck = validateRejectionReason(rejectionReason);
    if (!reasonCheck.isValid) {
      throw new BackendError({
        code: "MISSING_REJECTION_REASON",
        messageEn: "A non-empty rejection reason is mandatory (BR-08).",
        messageMr: "अर्ज नामंजूर करताना स्पष्ट कारण नोंदवणे बंधनकारक आहे (BR-08).",
      });
    }

    const normalized = normalizeApplicationReferenceInput(applicationNumber);

    return this.repos.transactions.runInTransaction(async (tx) => {
      const app = await this.repos.applications.findByApplicationNumber(normalized, tx);
      if (!app) {
        throw new BackendError({
          code: "INVALID_APPLICATION_REFERENCE",
          messageEn: `Application "${normalized}" not found.`,
          messageMr: `अर्ज "${normalized}" सापडला नाही.`,
        });
      }

      if (!isScrutinyTransitionAllowed(app.status, "REJECT")) {
        throw new BackendError({
          code: "INVALID_STATUS_TRANSITION",
          messageEn: `Cannot reject application in status "${app.status}". Application must be UNDER_REVIEW and not finalized.`,
          messageMr: `"${app.status}" स्थितीतील अर्ज नामंजूर करता येत नाही.`,
        });
      }

      const nowIso = new Date().toISOString();
      // BR-03 & BR-04: Rejection updates rejectedCount only; receivedCount & closure remain intact
      const updatedCap = await this.capacityService.recordDecisionOutcome(
        app.courseSlug,
        "REJECTED",
        tx
      );

      await this.repos.applications.update(
        {
          ...app,
          status: "REJECTED",
          decisionAtIso: nowIso,
          rejectionReasonMr: reasonCheck.trimmed,
          rejectionReasonEn: reasonCheck.trimmed,
          updatedAtIso: nowIso,
        },
        tx
      );

      const decisionRecord: ApplicationDecisionRecord = {
        decisionId: `dec-${app.applicationId}-${randomUUID()}`,
        applicationId: app.applicationId,
        applicationNumber: app.applicationNumber,
        decision: "REJECTED",
        rejectionReasonMr: reasonCheck.trimmed,
        rejectionReasonEn: reasonCheck.trimmed,
        decidedByActorId: actor.actorId,
        decidedByLabelMr: actor.displayLabelMr,
        decidedByLabelEn: actor.displayLabelEn,
        decidedAtIso: nowIso,
        capacityPreservedReceivedCount: updatedCap.receivedCount,
      };

      await this.repos.decisions.saveDecision(decisionRecord, tx);

      await this.repos.applications.appendStatusHistory(
        {
          historyId: `hist-${app.applicationId}-${randomUUID()}`,
          applicationId: app.applicationId,
          applicationNumber: app.applicationNumber,
          previousStatus: app.status,
          newStatus: "REJECTED",
          actorId: actor.actorId,
          actorLabelMr: actor.displayLabelMr,
          actorLabelEn: actor.displayLabelEn,
          reasonMr: reasonCheck.trimmed,
          reasonEn: reasonCheck.trimmed,
          occurredAtIso: nowIso,
        },
        tx
      );

      await this.auditService.recordEvent(
        {
          entityType: "APPLICATION",
          entityId: app.applicationId,
          actionType: "APPLICATION_REJECTED",
          previousState: app.status,
          newState: "REJECTED",
          actor,
          correlationId: randomUUID(),
          remarks: reasonCheck.trimmed,
          occurredAtIso: nowIso,
        },
        tx
      );

      return decisionRecord;
    });
  }
}
