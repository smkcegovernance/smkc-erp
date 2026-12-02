import type {
  ApplicationProgressMilestone,
  ApplicationStatusCode,
} from "./application-status";
import type { FormPolicyApprovalStatus } from "./application-form";
import type {
  CourseCriterionDetail,
  DocumentRequirementStatus,
  MarathiRequirementKeyword,
  PreliminaryDocumentItem,
  RequirementClassification,
} from "./course";
import type { ProgrammeDefinition } from "./programme";
import type {
  ScrutinySummaryCounts,
  SyntheticDecisionHistoryEntry,
  VerificationStatusCode,
} from "./scrutiny";

export type BackendActorType =
  | "PUBLIC_SYSTEM"
  | "SYNTHETIC_OFFICER"
  | "SYSTEM_TEST";

export interface ActorContext {
  actorId: string;
  actorType: BackendActorType;
  role: "SYSTEM" | "SYNTHETIC_SCRUTINY_OFFICER";
  displayLabelMr: string;
  displayLabelEn: string;
  isSyntheticTestActor: true;
}

export type PolicyRuleClassification = FormPolicyApprovalStatus;

export interface PolicySettingDescriptor<TValue = unknown> {
  key: string;
  classification: PolicyRuleClassification;
  pendingDecisionId: string | null;
  value: TValue;
  note: string;
}

export interface DepartmentalPolicyConfig {
  policyId: string;
  isOfficialSmkcPolicy: boolean;
  environment: "production_default" | "synthetic_test";
  registrationEnabled: boolean;
  publicSubmissionEnabled: boolean;
  adminDecisionsEnabled: boolean;
  allowSyntheticCapacitySimulation: boolean;
  trackingRequiresVerifiedIdentity: boolean;
  applicationLimitSource: "pending_departmental_decision" | "synthetic_test_limit";
  referenceNumberMode: "pending_departmental_decision" | "synthetic_demo_only";
  rules: {
    coursesPerApplicant: PolicySettingDescriptor<"single" | "multiple" | "unconfigured">;
    duplicateApplicationRule: PolicySettingDescriptor<"none" | "pending">;
    ageLimits: PolicySettingDescriptor<"none_enforced" | "pending">;
    identityVerificationMethod: PolicySettingDescriptor<"none" | "otp_pending">;
    aadhaarRequirement: PolicySettingDescriptor<"not_collected" | "pending">;
    higherQualificationSubstitution: PolicySettingDescriptor<"pending_departmental_decision">;
    requiredDocuments: PolicySettingDescriptor<"proposed_only">;
    conditionalDocuments: PolicySettingDescriptor<"optional_when_not_applicable">;
    registrationSchedule: PolicySettingDescriptor<{
      isOpen: boolean;
      opensAtIso: string | null;
      closesAtIso: string | null;
    }>;
    approvalHierarchy: PolicySettingDescriptor<"single_tier_test_only" | "pending">;
    verificationCompletenessRequirement: PolicySettingDescriptor<{
      allowAcceptWithPendingItemsInTest: boolean;
    }>;
    notificationRequirements: PolicySettingDescriptor<"disabled">;
    correctionAndWithdrawal: PolicySettingDescriptor<"disabled">;
  };
}

export interface ProgrammeRegistrationSummary {
  programme: ProgrammeDefinition;
  courseCount: number;
  totalListedSeatCapacity: number;
  registrationOpen: boolean;
  registrationStatus: "NOT_YET_OPEN" | "OPEN_SYNTHETIC_TEST" | "CLOSED";
}

export interface CourseCapacityState {
  courseCode: string;
  programmeCode: string;
  slug: string;
  listedSeatCapacity: number;
  approvedApplicationLimit: number;
  limitApprovalStatus: "pending_departmental_decision" | "synthetic_test_equivalent";
  receivedCount: number;
  acceptedCount: number;
  rejectedCount: number;
  pendingScrutinyCount: number;
  isPermanentlyClosed: boolean;
  closedAtIso: string | null;
  updatedAtIso: string;
}

export interface ApplicantDomainInfo {
  fullName: string;
  gender: string;
  dateOfBirthIso: string;
  calculatedAge: number;
  mobileMaskedOrSynthetic: string;
  email: string;
  highestEducation: string;
  addressLine: string;
  claimedCity: string;
  pinCode: string;
  residenceProofType: string;
  declarationAccepted: boolean;
}

export interface ApplicationEligibilityResponseRecord {
  responseId: string;
  applicationId: string;
  criterionId: string;
  order: number;
  requirementClassification: RequirementClassification;
  marathiKeyword: MarathiRequirementKeyword | null;
  answer: "yes" | "no" | "acknowledged" | "not_applicable";
  selectedEducationValue?: string;
}

export interface ApplicationDocumentMetadataRecord {
  documentRecordId: string;
  applicationId: string;
  documentRequirementId: string;
  category: PreliminaryDocumentItem["category"];
  requirementStatus: DocumentRequirementStatus;
  originalFileName: string;
  validatedContentType: "application/pdf" | "image/jpeg" | "image/png";
  fileSizeBytes: number;
  storageReference: string;
  isApplicable: boolean;
  verificationStatus: VerificationStatusCode;
  uploadedAtIso: string;
}

export interface ApplicationRecord {
  applicationId: string;
  applicationNumber: string;
  idempotencyKey: string;
  idempotencyPayloadHash: string;
  programmeCode: string;
  courseCode: string;
  courseSlug: string;
  status: ApplicationStatusCode;
  applicant: ApplicantDomainInfo;
  submittedAtIso: string;
  decisionAtIso: string | null;
  rejectionReasonMr: string | null;
  rejectionReasonEn: string | null;
  isSynthetic: true;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface ApplicationStatusHistoryRecord {
  historyId: string;
  applicationId: string;
  applicationNumber: string;
  previousStatus: ApplicationStatusCode | null;
  newStatus: ApplicationStatusCode;
  actorId: string;
  actorLabelMr: string;
  actorLabelEn: string;
  reasonMr: string | null;
  reasonEn: string | null;
  occurredAtIso: string;
}

export interface CriterionVerificationRecord {
  verificationId: string;
  applicationId: string;
  criterionId: string;
  order: number;
  requirementClassification: RequirementClassification;
  verificationStatus: VerificationStatusCode;
  remarks: string;
  updatedByActorId: string;
  updatedAtIso: string;
}

export interface DocumentVerificationRecord {
  verificationId: string;
  applicationId: string;
  documentRequirementId: string;
  requirementStatus: DocumentRequirementStatus;
  verificationStatus: VerificationStatusCode;
  remarks: string;
  updatedByActorId: string;
  updatedAtIso: string;
}

export interface ScrutinyRecord {
  application: ApplicationRecord;
  courseCapacity: CourseCapacityState;
  criterionResponses: readonly ApplicationEligibilityResponseRecord[];
  criterionVerifications: readonly CriterionVerificationRecord[];
  documentMetadata: readonly ApplicationDocumentMetadataRecord[];
  documentVerifications: readonly DocumentVerificationRecord[];
  statusHistory: readonly ApplicationStatusHistoryRecord[];
  decisionRecord: ApplicationDecisionRecord | null;
  summary: ScrutinySummaryCounts;
}

export interface ApplicationDecisionRecord {
  decisionId: string;
  applicationId: string;
  applicationNumber: string;
  decision: "ACCEPTED" | "REJECTED";
  rejectionReasonMr: string | null;
  rejectionReasonEn: string | null;
  decidedByActorId: string;
  decidedByLabelMr: string;
  decidedByLabelEn: string;
  decidedAtIso: string;
  capacityPreservedReceivedCount: number;
}

export type AuditActionType =
  | "APPLICATION_CREATED"
  | "APPLICATION_STATUS_CHANGED"
  | "SCRUTINY_STARTED"
  | "ELIGIBILITY_VERIFIED"
  | "DOCUMENT_VERIFIED"
  | "APPLICATION_ACCEPTED"
  | "APPLICATION_REJECTED"
  | "REGISTRATION_CLOSED";

export interface AuditEventRecord {
  eventId: string;
  entityType: "APPLICATION" | "COURSE_CAPACITY" | "SCRUTINY";
  entityId: string;
  actionType: AuditActionType;
  previousState: string | null;
  newState: string;
  occurredAtIso: string;
  actorId: string;
  correlationId: string;
  remarks: string | null;
}

export interface IdempotencyRecord {
  idempotencyKey: string;
  programmeCode: string;
  courseSlug: string;
  payloadHash: string;
  applicationId: string;
  applicationNumber: string;
  createdAtIso: string;
}

export interface SubmitApplicationInput {
  idempotencyKey: string;
  programmeCode: string;
  courseSlug: string;
  applicant: {
    fullName: string;
    gender: string;
    dateOfBirthIso: string;
    mobile: string;
    email: string;
    highestEducation: string;
    addressLine: string;
    claimedCity: string;
    pinCode: string;
    residenceProofType: string;
  };
  eligibilityResponses: readonly {
    criterionId: string;
    answer: "yes" | "no" | "acknowledged" | "not_applicable";
    selectedEducationValue?: string;
  }[];
  documents: readonly {
    documentRequirementId: string;
    originalFileName: string;
    contentType: string;
    fileSizeBytes: number;
    isApplicable?: boolean;
  }[];
  declarationAccepted: boolean;
}

export interface PublicApplicationAcknowledgement {
  isDemonstration: true;
  watermarkMr: string;
  watermarkEn: string;
  applicationNumber: string;
  programmeCode: string;
  programmeNameMr: string;
  programmeNameEn: string;
  courseCode: string;
  courseSlug: string;
  courseName: string;
  applicantDisplayName: string;
  submittedAtIso: string;
  status: ApplicationStatusCode;
  trackingInstructionsMr: string;
  trackingInstructionsEn: string;
}

export interface TrackingAuthorizationContext {
  verifiedBy: "SYNTHETIC_TEST_VERIFIED" | "UNVERIFIED";
  verifiedReference?: string;
  isSyntheticTestContext: boolean;
}

export interface PublicApplicationTrackingView {
  isSynthetic: true;
  applicationNumber: string;
  programmeCode: string;
  courseCode: string;
  courseSlug: string;
  courseName: string;
  applicantDisplayName: string;
  receivedAtIso: string;
  status: ApplicationStatusCode;
  decisionAtIso: string | null;
  rejectionReasonMr: string | null;
  rejectionReasonEn: string | null;
  statusHistory: readonly ApplicationProgressMilestone[];
}

export interface CourseReportingRow {
  srNo: number;
  courseCode: string;
  programmeCode: string;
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
}

export interface ProgrammeReportingSummary {
  programmeCode: string;
  totalCourses: number;
  totalListedCapacity: number;
  totalApprovedLimit: number;
  totalReceivedCount: number;
  submittedCount: number;
  underReviewCount: number;
  acceptedCount: number;
  rejectedCount: number;
  pendingScrutinyCount: number;
  courses: readonly CourseReportingRow[];
}

export interface BackendApiResponse<TData> {
  ok: boolean;
  data?: TData;
  error?: {
    code: string;
    messageEn: string;
    messageMr: string;
    fieldErrors?: Record<string, string>;
  };
}

export interface AdminScrutinyWorkspaceDetail {
  scrutiny: ScrutinyRecord;
  criteria: readonly CourseCriterionDetail[];
  documentRequirements: readonly PreliminaryDocumentItem[];
  decisionHistoryView: readonly SyntheticDecisionHistoryEntry[];
}
