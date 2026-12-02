import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { BackendError } from "@/lib/backend/errors";
import { getAllowedCriterionVerificationStatuses, getAllowedDocumentVerificationStatuses } from "@/lib/admin/scrutiny-logic";
import type { IBackendRepositories } from "@/repositories/interfaces";
import type { AuditService } from "@/services/audit.service";
import type { CapacityService } from "@/services/capacity.service";
import type { CourseService } from "@/services/course.service";
import type { DocumentService } from "@/services/document.service";
import type { ProgrammeService } from "@/services/programme.service";
import type { ReferenceNumberService } from "@/services/reference-number.service";
import type {
  ActorContext,
  ApplicationEligibilityResponseRecord,
  ApplicationRecord,
  CriterionVerificationRecord,
  DepartmentalPolicyConfig,
  DocumentVerificationRecord,
  PublicApplicationAcknowledgement,
  SubmitApplicationInput,
} from "@/types/backend";
import { validateServerApplicationPayload } from "@/validations/backend-application";

function maskSyntheticMobile(mobile: string): string {
  const digits = mobile.trim();
  if (digits.length < 4) return "XXXXXX0000";
  return `XXXXXX${digits.slice(-4)}`;
}

function computeCanonicalPayloadHash(input: SubmitApplicationInput): string {
  const canonical = JSON.stringify({
    programmeCode: input.programmeCode,
    courseSlug: input.courseSlug,
    applicant: input.applicant,
    eligibilityResponses: [...input.eligibilityResponses].sort((a, b) =>
      a.criterionId.localeCompare(b.criterionId)
    ),
    documents: [...input.documents].sort((a, b) =>
      a.documentRequirementId.localeCompare(b.documentRequirementId)
    ),
    declarationAccepted: input.declarationAccepted,
  });
  return createHash("sha256").update(canonical).digest("hex");
}

function createPublicSystemActor(): ActorContext {
  return {
    actorId: "system:public-submission",
    actorType: "PUBLIC_SYSTEM",
    role: "SYSTEM",
    displayLabelMr: "नागरिक अर्ज प्रणाली",
    displayLabelEn: "Citizen Submission System",
    isSyntheticTestActor: true,
  };
}

export interface SubmitApplicationResult {
  acknowledgement: PublicApplicationAcknowledgement;
  replayedFromIdempotency: boolean;
}

/**
 * Server-side application submission orchestrator.
 *
 * Enforces policy gate -> programme/course validation -> payload validation ->
 * technical idempotency -> atomic transaction boundary (capacity slot check/consume,
 * sequence allocation, record + responses + document metadata + initial scrutiny
 * records + SUBMITTED status history + audit logs) -> post-commit acknowledgement.
 */
export class ApplicationProcessingService {
  private readonly repos: IBackendRepositories;
  private readonly policy: DepartmentalPolicyConfig;
  private readonly programmeService: ProgrammeService;
  private readonly courseService: CourseService;
  private readonly capacityService: CapacityService;
  private readonly referenceNumberService: ReferenceNumberService;
  private readonly documentService: DocumentService;
  private readonly auditService: AuditService;

  constructor(
    repos: IBackendRepositories,
    policy: DepartmentalPolicyConfig,
    programmeService: ProgrammeService,
    courseService: CourseService,
    capacityService: CapacityService,
    referenceNumberService: ReferenceNumberService,
    documentService: DocumentService,
    auditService: AuditService
  ) {
    this.repos = repos;
    this.policy = policy;
    this.programmeService = programmeService;
    this.courseService = courseService;
    this.capacityService = capacityService;
    this.referenceNumberService = referenceNumberService;
    this.documentService = documentService;
    this.auditService = auditService;
  }

  async submitApplication(
    rawPayload: unknown
  ): Promise<SubmitApplicationResult> {
    if (
      !this.policy.publicSubmissionEnabled ||
      !this.policy.registrationEnabled ||
      !this.policy.rules.registrationSchedule.value.isOpen
    ) {
      throw new BackendError({
        code: "REGISTRATION_UNAVAILABLE",
        messageEn:
          "Public application submission is currently disabled pending departmental registration schedule and backend readiness.",
        messageMr:
          "अधिकृत नोंदणी वेळापत्रक व विभागीय मंजुरी पूर्ण होईपर्यंत ऑनलाइन अर्ज स्वीकृती सध्या बंद आहे.",
      });
    }

    if (!rawPayload || typeof rawPayload !== "object" || Array.isArray(rawPayload)) {
      throw new BackendError({
        code: "INVALID_REQUEST",
        messageEn: "Application request payload must be an object.",
        messageMr: "अर्ज विनंतीचा तपशील वैध असणे आवश्यक आहे.",
      });
    }

    const preliminary = rawPayload as Record<string, unknown>;
    const rawProgrammeCode =
      typeof preliminary.programmeCode === "string"
        ? preliminary.programmeCode.trim()
        : "";
    const rawCourseSlug =
      typeof preliminary.courseSlug === "string"
        ? preliminary.courseSlug.trim()
        : "";

    const programme = await this.programmeService.resolveProgramme(rawProgrammeCode);
    const course = await this.courseService.validateProgrammeCourseAssociation(
      programme.programmeCode,
      rawCourseSlug
    );

    const { normalizedInput, calculatedAge } = validateServerApplicationPayload(
      rawPayload,
      course
    );
    const payloadHash = computeCanonicalPayloadHash(normalizedInput);
    const actor = createPublicSystemActor();

    return this.repos.transactions.runInTransaction(async (tx) => {
      const existingIdempotency = await this.repos.idempotency.findByKey(
        normalizedInput.idempotencyKey,
        tx
      );

      if (existingIdempotency) {
        if (existingIdempotency.payloadHash !== payloadHash) {
          throw new BackendError({
            code: "DUPLICATE_IDEMPOTENCY_CONFLICT",
            messageEn:
              "Idempotency key was already used with a different application payload.",
            messageMr:
              "हाच व्यवहार ओळख क्रमांक वेगळ्या अर्जाच्या तपशीलासह आधीच वापरला गेला आहे.",
          });
        }

        const existingApp = await this.repos.applications.findById(
          existingIdempotency.applicationId,
          tx
        );
        if (!existingApp) {
          throw new BackendError({
            code: "REPOSITORY_FAILURE",
            messageEn: "Idempotency record references a missing application.",
            messageMr: "नोंदवलेल्या व्यवहार क्रमांकाशी संबंधित अर्ज आढळला नाही.",
          });
        }

        return {
          replayedFromIdempotency: true,
          acknowledgement: {
            isDemonstration: true,
            watermarkMr: "प्रायोगिक / नमुना पोचपावती",
            watermarkEn: "DEMONSTRATION / SYNTHETIC ACKNOWLEDGEMENT",
            applicationNumber: existingApp.applicationNumber,
            programmeCode: programme.programmeCode,
            programmeNameMr: programme.nameMr,
            programmeNameEn: programme.nameEn,
            courseCode: course.courseCode,
            courseSlug: course.slug,
            courseName: course.courseName,
            applicantDisplayName: existingApp.applicant.fullName,
            submittedAtIso: existingApp.submittedAtIso,
            status: existingApp.status,
            trackingInstructionsMr:
              "अर्जाची स्थिती तपासण्यासाठी हा नमुना अर्ज क्रमांक सुरक्षित ठेवा.",
            trackingInstructionsEn:
              "Retain this synthetic reference number for demonstration tracking checks.",
          },
        };
      }

      const correlationId = randomUUID();

      // Atomic capacity check and increment (throws CAPACITY_EXHAUSTED if full)
      await this.capacityService.checkAndConsumeSlot(
        course.slug,
        actor,
        correlationId,
        tx
      );

      const submittedAtIso = new Date().toISOString();
      const year = new Date(submittedAtIso).getUTCFullYear();
      const applicationNumber =
        await this.referenceNumberService.allocateApplicationNumber(
          programme.programmeCode,
          year,
          tx
        );
      const applicationId = `app-${randomUUID()}`;

      const appRecord: ApplicationRecord = {
        applicationId,
        applicationNumber,
        idempotencyKey: normalizedInput.idempotencyKey,
        idempotencyPayloadHash: payloadHash,
        programmeCode: programme.programmeCode,
        courseCode: course.courseCode,
        courseSlug: course.slug,
        status: "SUBMITTED",
        applicant: {
          fullName: normalizedInput.applicant.fullName,
          gender: normalizedInput.applicant.gender,
          dateOfBirthIso: normalizedInput.applicant.dateOfBirthIso,
          calculatedAge,
          mobileMaskedOrSynthetic: maskSyntheticMobile(
            normalizedInput.applicant.mobile
          ),
          email: normalizedInput.applicant.email,
          highestEducation: normalizedInput.applicant.highestEducation,
          addressLine: normalizedInput.applicant.addressLine,
          claimedCity: normalizedInput.applicant.claimedCity,
          pinCode: normalizedInput.applicant.pinCode,
          residenceProofType: normalizedInput.applicant.residenceProofType,
          declarationAccepted: true,
        },
        submittedAtIso,
        decisionAtIso: null,
        rejectionReasonMr: null,
        rejectionReasonEn: null,
        isSynthetic: true,
        createdAtIso: submittedAtIso,
        updatedAtIso: submittedAtIso,
      };

      await this.repos.applications.insert(appRecord, tx);

      const criterionById = new Map(
        course.allCriteria.map((c) => [`${course.courseCode}-crit-${c.order}`, c])
      );
      const eligibilityRecords: ApplicationEligibilityResponseRecord[] =
        normalizedInput.eligibilityResponses.map((resp, idx) => {
          const criterion = criterionById.get(resp.criterionId)!;
          return {
            responseId: `elig-${applicationId}-${idx + 1}`,
            applicationId,
            criterionId: resp.criterionId,
            order: criterion.order,
            requirementClassification: criterion.requirementClassification,
            marathiKeyword: criterion.marathiKeyword,
            answer: resp.answer,
            ...(resp.selectedEducationValue
              ? { selectedEducationValue: resp.selectedEducationValue }
              : {}),
          };
        });

      await this.repos.eligibilityResponses.saveBatch(eligibilityRecords, tx);

      const docRecords = this.documentService.buildDocumentMetadataRecords(
        applicationId,
        course.slug,
        course.documentRequirements,
        normalizedInput.documents,
        submittedAtIso
      );
      await this.repos.documents.saveBatch(docRecords, tx);

      // Initialize scrutiny verification records cleanly
      const criterionVerifications: CriterionVerificationRecord[] =
        eligibilityRecords.map((er) => {
          const allowed = getAllowedCriterionVerificationStatuses(
            er.requirementClassification
          );
          const initialStatus =
            er.answer === "not_applicable" && allowed.includes("NOT_APPLICABLE")
              ? "NOT_APPLICABLE"
              : "PENDING";
          return {
            verificationId: `cv-${applicationId}-${er.criterionId}`,
            applicationId,
            criterionId: er.criterionId,
            order: er.order,
            requirementClassification: er.requirementClassification,
            verificationStatus: initialStatus,
            remarks: "",
            updatedByActorId: actor.actorId,
            updatedAtIso: submittedAtIso,
          };
        });
      await this.repos.scrutiny.saveCriterionVerifications(
        criterionVerifications,
        tx
      );

      const docVerifications: DocumentVerificationRecord[] = docRecords.map(
        (dr) => {
          const allowed = getAllowedDocumentVerificationStatuses(
            dr.requirementStatus
          );
          const initialStatus =
            !dr.isApplicable && allowed.includes("NOT_APPLICABLE")
              ? "NOT_APPLICABLE"
              : "PENDING";
          return {
            verificationId: `dv-${applicationId}-${dr.documentRequirementId}`,
            applicationId,
            documentRequirementId: dr.documentRequirementId,
            requirementStatus: dr.requirementStatus,
            verificationStatus: initialStatus,
            remarks: "",
            updatedByActorId: actor.actorId,
            updatedAtIso: submittedAtIso,
          };
        }
      );
      await this.repos.scrutiny.saveDocumentVerifications(docVerifications, tx);

      await this.repos.applications.appendStatusHistory(
        {
          historyId: `hist-${applicationId}-1`,
          applicationId,
          applicationNumber,
          previousStatus: null,
          newStatus: "SUBMITTED",
          actorId: actor.actorId,
          actorLabelMr: actor.displayLabelMr,
          actorLabelEn: actor.displayLabelEn,
          reasonMr: null,
          reasonEn: null,
          occurredAtIso: submittedAtIso,
        },
        tx
      );

      await this.repos.idempotency.save(
        {
          idempotencyKey: normalizedInput.idempotencyKey,
          programmeCode: programme.programmeCode,
          courseSlug: course.slug,
          payloadHash,
          applicationId,
          applicationNumber,
          createdAtIso: submittedAtIso,
        },
        tx
      );

      await this.auditService.recordEvent(
        {
          entityType: "APPLICATION",
          entityId: applicationId,
          actionType: "APPLICATION_CREATED",
          previousState: null,
          newState: JSON.stringify({
            applicationNumber,
            courseSlug: course.slug,
            status: "SUBMITTED",
          }),
          actor,
          correlationId,
          occurredAtIso: submittedAtIso,
        },
        tx
      );

      return {
        replayedFromIdempotency: false,
        acknowledgement: {
          isDemonstration: true,
          watermarkMr: "प्रायोगिक / नमुना पोचपावती",
          watermarkEn: "DEMONSTRATION / SYNTHETIC ACKNOWLEDGEMENT",
          applicationNumber,
          programmeCode: programme.programmeCode,
          programmeNameMr: programme.nameMr,
          programmeNameEn: programme.nameEn,
          courseCode: course.courseCode,
          courseSlug: course.slug,
          courseName: course.courseName,
          applicantDisplayName: appRecord.applicant.fullName,
          submittedAtIso,
          status: appRecord.status,
          trackingInstructionsMr:
            "अर्जाची स्थिती तपासण्यासाठी हा नमुना अर्ज क्रमांक सुरक्षित ठेवा.",
          trackingInstructionsEn:
            "Retain this synthetic reference number for demonstration tracking checks.",
        },
      };
    });
  }
}
