import "server-only";
import {
  PRODUCTION_DEFAULT_POLICY,
  createSyntheticTestPolicy,
} from "@/config/backend-policy.config";
import { createInMemoryBackendRepositories } from "@/repositories/in-memory/in-memory-store";
import type { IBackendRepositories } from "@/repositories/interfaces";
import { AcknowledgementService } from "@/services/acknowledgement.service";
import { ApplicationProcessingService } from "@/services/application-processing.service";
import { AuditService } from "@/services/audit.service";
import { CapacityService } from "@/services/capacity.service";
import { CourseService } from "@/services/course.service";
import { DecisionService } from "@/services/decision.service";
import { DocumentService } from "@/services/document.service";
import { ProgrammeService } from "@/services/programme.service";
import { ReferenceNumberService } from "@/services/reference-number.service";
import { ReportingService } from "@/services/reporting.service";
import { ScrutinyService } from "@/services/scrutiny.service";
import { TrackingService } from "@/services/tracking.service";
import type { ActorContext, DepartmentalPolicyConfig } from "@/types/backend";

export interface BackendModuleContainer {
  readonly policy: DepartmentalPolicyConfig;
  readonly repositories: IBackendRepositories;
  readonly programmes: ProgrammeService;
  readonly courses: CourseService;
  readonly capacity: CapacityService;
  readonly referenceNumbers: ReferenceNumberService;
  readonly documents: DocumentService;
  readonly audit: AuditService;
  readonly applicationProcessing: ApplicationProcessingService;
  readonly acknowledgement: AcknowledgementService;
  readonly tracking: TrackingService;
  readonly scrutiny: ScrutinyService;
  readonly decisions: DecisionService;
  readonly reporting: ReportingService;
}

export function createBackendContainer(
  repositories: IBackendRepositories = createInMemoryBackendRepositories(),
  policy: DepartmentalPolicyConfig = PRODUCTION_DEFAULT_POLICY
): BackendModuleContainer {
  const programmes = new ProgrammeService(repositories, policy);
  const courses = new CourseService(repositories, policy);
  const audit = new AuditService(repositories.audit);
  const capacity = new CapacityService(
    repositories.capacity,
    repositories.audit,
    policy
  );
  const referenceNumbers = new ReferenceNumberService(
    repositories.sequences,
    policy
  );
  const documents = new DocumentService();
  const applicationProcessing = new ApplicationProcessingService(
    repositories,
    policy,
    programmes,
    courses,
    capacity,
    referenceNumbers,
    documents,
    audit
  );
  const acknowledgement = new AcknowledgementService(repositories);
  const tracking = new TrackingService(repositories, policy);
  const scrutiny = new ScrutinyService(repositories, policy, audit);
  const decisions = new DecisionService(repositories, policy, capacity, audit);
  const reporting = new ReportingService(repositories);

  return {
    policy,
    repositories,
    programmes,
    courses,
    capacity,
    referenceNumbers,
    documents,
    audit,
    applicationProcessing,
    acknowledgement,
    tracking,
    scrutiny,
    decisions,
    reporting,
  };
}

/**
 * Helper for isolated Phase 2 tests to construct a trusted synthetic officer actor
 * without accepting untrusted client-supplied officer headers or parameters.
 */
export function createSyntheticTestOfficerActor(
  officerId: string = "SYNTHETIC-OFFICER-01"
): ActorContext {
  return {
    actorId: officerId,
    actorType: "SYNTHETIC_OFFICER",
    role: "SYNTHETIC_SCRUTINY_OFFICER",
    displayLabelMr: "नमुना तपासणी अधिकारी (प्रायोगिक)",
    displayLabelEn: "Synthetic Scrutiny Officer (Test)",
    isSyntheticTestActor: true,
  };
}

export { PRODUCTION_DEFAULT_POLICY, createSyntheticTestPolicy };
