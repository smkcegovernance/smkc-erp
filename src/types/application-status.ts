export type ApplicationStatusCode =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "ACCEPTED"
  | "REJECTED";

export interface ApplicationStatusConfig {
  code: ApplicationStatusCode;
  labelMr: string;
  labelEn: string;
  descriptionMr: string;
  descriptionEn: string;
  statusVariant: "info" | "pending" | "open" | "closed";
  iconSymbol: string;
}

export type ApplicationStageState =
  | "completed"
  | "current"
  | "pending"
  | "rejected";

export interface ApplicationProgressMilestone {
  stageKey: "received" | "verification" | "decision";
  titleMr: string;
  titleEn: string;
  state: ApplicationStageState;
  dateLabelMr?: string;
  dateLabelEn?: string;
  noteMr?: string;
  noteEn?: string;
}

export interface ApplicationReferenceConfig {
  proposedPattern: string;
  exampleProductionPattern: string;
  demoPrefix: string;
  exampleDemoPattern: string;
  sequenceDigits: number;
  approvalStatus: "pending_departmental_decision" | "approved";
}

export interface ApplicationAcknowledgementViewModel {
  isDemonstration: boolean;
  watermarkMr: string;
  watermarkEn: string;
  sampleApplicationNumber: string;
  /** Optional matching tracking fixture ID ONLY when receipt & tracking share the exact same course & status. */
  linkedTrackingRef?: string;
  proposedPatternNoteMr: string;
  proposedPatternNoteEn: string;
  syntheticApplicantName: string;
  programmeNameMr: string;
  programmeNameEn: string;
  departmentMr: string;
  departmentEn: string;
  courseCode: string;
  courseSlug: string;
  courseName: string;
  durationMr: string;
  durationEn: string;
  syntheticSubmittedAtMr: string;
  syntheticSubmittedAtEn: string;
  status: ApplicationStatusCode;
}

export interface ApplicationTrackingRecord {
  isSynthetic: boolean;
  applicationNumber: string;
  syntheticApplicantName: string;
  programmeCode: string;
  courseSlug: string;
  courseCode: string;
  courseName: string;
  durationMr: string;
  durationEn: string;
  appliedDateMr: string;
  appliedDateEn: string;
  appliedDateIso?: string;
  claimedCityMr?: string;
  claimedCityEn?: string;
  status: ApplicationStatusCode;
  decisionDateMr?: string;
  decisionDateEn?: string;
  rejectionReasonMr?: string;
  rejectionReasonEn?: string;
  history: readonly ApplicationProgressMilestone[];
}
