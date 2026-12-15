import type { ApplicationStatusCode, ApplicationTrackingRecord } from "./application-status";
import type { DocumentRequirementStatus, MarathiRequirementKeyword, RequirementClassification } from "./course";

export type VerificationStatusCode =
  | "PENDING"
  | "VERIFIED"
  | "DISCREPANCY"
  | "NOT_APPLICABLE";

export interface VerificationStatusConfig {
  code: VerificationStatusCode;
  labelMr: string;
  labelEn: string;
  descriptionMr: string;
  descriptionEn: string;
  badgeVariant: "pending" | "open" | "closed" | "info";
  symbol: string;
}

export interface SyntheticAttachmentDetail {
  fileName: string;
  sizeBytes: number;
  mimeType: string;
  uploadedAtMr: string;
  uploadedAtEn: string;
  previewSummaryMr: string;
  previewSummaryEn: string;
}

export interface SyntheticApplicantProfile {
  genderMr: string;
  genderEn: string;
  dateOfBirthIso: string;
  calculatedAge: number;
  mobileMasked: string;
  emailSynthetic: string;
  highestEducationValue: string;
  highestEducationLabelMr: string;
  highestEducationLabelEn: string;
  addressLineMr: string;
  addressLineEn: string;
  wardPlaceholderMr: string;
  wardPlaceholderEn: string;
  pinCode: string;
  residenceProofTypeValue: string;
  residenceProofLabelMr: string;
  residenceProofLabelEn: string;
  declarationAccepted: boolean;
}

export interface SyntheticCriterionResponse {
  criterionId: string;
  order: number;
  answer: "yes" | "no" | "acknowledged" | "not_applicable";
  selectedEducationLabelMr?: string;
  selectedEducationLabelEn?: string;
}

export interface EligibilityVerificationItem {
  criterionId: string;
  order: number;
  textMr: string;
  textEn: string;
  englishReviewStatus: "pending_review" | "approved";
  requirementClassification: RequirementClassification;
  marathiKeyword: MarathiRequirementKeyword | null;
  response: SyntheticCriterionResponse;
  verificationStatus: VerificationStatusCode;
  remarks: string;
}

export interface DocumentVerificationItem {
  documentId: string;
  category: "identity_age" | "education" | "residence" | "other";
  requirementStatus: DocumentRequirementStatus;
  titleMr: string;
  titleEn: string;
  descriptionMr: string;
  descriptionEn: string;
  alternativesMr?: readonly string[];
  alternativesEn?: readonly string[];
  isApplicable: boolean;
  downloadUrl?: string;
  syntheticAttachment?: SyntheticAttachmentDetail;
  verificationStatus: VerificationStatusCode;
  remarks: string;
}

export type SyntheticHistoryActionType =
  | "SUBMITTED"
  | "START_SCRUTINY"
  | "ACCEPTED"
  | "REJECTED";

export interface SyntheticDecisionHistoryEntry {
  id: string;
  previousStatus: ApplicationStatusCode | null;
  newStatus: ApplicationStatusCode;
  timestampMr: string;
  timestampEn: string;
  officerLabelMr: string;
  officerLabelEn: string;
  actionType: SyntheticHistoryActionType;
  actionTitleMr: string;
  actionTitleEn: string;
  noteMr: string;
  noteEn: string;
  verificationRemarksSummary?: string;
  rejectionReasonMr?: string;
  rejectionReasonEn?: string;
}

export interface SyntheticScrutinySeedFixture {
  applicationNumber: string;
  profile: SyntheticApplicantProfile;
  criterionResponses: readonly SyntheticCriterionResponse[];
  initialEligibilityStatusById: Record<string, VerificationStatusCode>;
  initialEligibilityRemarksById: Record<string, string>;
  attachedDocumentsById: Record<string, SyntheticAttachmentDetail>;
  initialDocumentStatusById: Record<string, VerificationStatusCode>;
  initialDocumentRemarksById: Record<string, string>;
  initialDecisionHistory: readonly SyntheticDecisionHistoryEntry[];
}

export interface AdminScrutinyRecord {
  tracking: ApplicationTrackingRecord;
  courseCapacity: number;
  courseDurationMr: string;
  courseDurationEn: string;
  courseEducationStandardLabelMr: string;
  courseEducationStandardLabelEn: string;
  drivingLegalNoteMr?: string;
  drivingLegalNoteEn?: string;
  profile: SyntheticApplicantProfile;
  eligibilityItems: readonly EligibilityVerificationItem[];
  documentItems: readonly DocumentVerificationItem[];
  decisionHistory: readonly SyntheticDecisionHistoryEntry[];
  isModifiedInSession: boolean;
}

export interface ScrutinySummaryCounts {
  totalApplicableCriteria: number;
  verifiedCriteria: number;
  pendingCriteria: number;
  discrepancyCriteria: number;
  notApplicableCriteria: number;
  applicableDocuments: number;
  verifiedDocuments: number;
  pendingDocuments: number;
  discrepancyDocuments: number;
  notApplicableDocuments: number;
  remarksCount: number;
  declarationAccepted: boolean;
  outstandingCount: number;
}

export interface AdminApplicationsSavedFilters {
  query: string;
  programmeCode: string;
  courseSlug: string;
  status: "ALL" | ApplicationStatusCode;
  appliedDateIso: string;
  sortBy: "reference" | "date" | "course" | "status";
  sortDirection: "asc" | "desc";
  pageSize: number;
  requestedPage: number;
  scrollY: number;
}
