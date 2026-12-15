import type {
  CourseDetailViewModel,
  HigherQualificationSubstitutionPolicy,
  MarathiRequirementKeyword,
  PreliminaryDocumentItem,
  RequirementClassification,
} from "./course";

export type FormPolicyApprovalStatus =
  | "confirmed_business_rule"
  | "technical_validation"
  | "proposed_departmental_requirement"
  | "conditional_requirement"
  | "pending_departmental_decision";

export type FormSectionId =
  | "course_info"
  | "personal_info"
  | "residential_info"
  | "course_eligibility"
  | "document_requirements"
  | "preview";

export type FormInputType =
  | "readonly"
  | "text"
  | "date"
  | "tel"
  | "email"
  | "select"
  | "textarea"
  | "yes_no"
  | "education_level"
  | "acknowledgement"
  | "mock_file";

export interface FormFieldOption {
  value: string;
  labelMr: string;
  labelEn: string;
}

export interface ConfiguredFormField {
  id: string;
  key: string;
  /** Identifies programme-wide scope (e.g. "SMKC-WCD-SKILL-2026") vs universal civic fields */
  programmeScope: "common" | string;
  courseSlug?: string;
  section: FormSectionId;
  order: number;
  labelMr: string;
  labelEn: string;
  helpTextMr?: string;
  helpTextEn?: string;
  placeholderMr?: string;
  placeholderEn?: string;
  inputType: FormInputType;
  requiredForDemo: boolean;
  options?: readonly FormFieldOption[];
  applicabilityNoteMr?: string;
  applicabilityNoteEn?: string;
  approvalStatus: FormPolicyApprovalStatus;
  sourceCriterionOrder?: number;
  readonly?: boolean;
}

export type EligibilityResponseType =
  | "education_level"
  | "yes_no"
  | "acknowledgement";

export interface EligibilityQuestionItem {
  questionId: string;
  criterionId: string;
  courseCode: string;
  slug: string;
  order: number;
  textMr: string;
  textEn: string;
  englishReviewStatus: "pending_review" | "approved";
  requirementClassification: RequirementClassification;
  marathiKeyword: MarathiRequirementKeyword | null;
  responseType: EligibilityResponseType;
  promptMr: string;
  promptEn: string;
  options?: readonly FormFieldOption[];
  approvalStatus: FormPolicyApprovalStatus;
}

export interface DeclarationConfiguration {
  id: string;
  programmeCode: string;
  versionStatus: "provisional";
  approvalStatus: FormPolicyApprovalStatus;
  titleMr: string;
  titleEn: string;
  disclaimerMr: string;
  disclaimerEn: string;
  statementsMr: readonly string[];
  statementsEn: readonly string[];
  checkboxLabelMr: string;
  checkboxLabelEn: string;
}

export interface MockUploadedAttachment {
  documentId: string;
  fileName: string;
  sizeBytes: number;
  fileSizeLabel: string;
  mimeType: string;
  attachedAtLabel: string;
  file?: File;
  uploadId?: string;
  sha256Digest?: string;
}

export interface SyntheticDocumentFixture {
  fileName: string;
  sizeBytes: number;
  mimeType: string;
}

export interface ApplicationPersonalData {
  fullName: string;
  gender: string;
  dateOfBirth: string;
  mobileNumber: string;
  email: string;
  highestEducation: string;
  mobileVerificationChallengeId?: string;
}

export interface ApplicationResidentialData {
  city: string;
  addressLine: string;
  wardNumber: string;
  pinCode: string;
  residenceProofType: string;
}

export interface EligibilityAnswerEntry {
  answer: string;
  selectedEducation?: string;
}

export interface ApplicationFormState {
  activeStepIndex: number;
  personal: ApplicationPersonalData;
  residential: ApplicationResidentialData;
  eligibilityResponses: Record<string, EligibilityAnswerEntry>;
  mockAttachments: Record<string, MockUploadedAttachment | undefined>;
  declarationAccepted: boolean;
}

export interface CourseApplicationFormDefinition {
  programmeCode: string;
  course: CourseDetailViewModel;
  personalFields: readonly ConfiguredFormField[];
  residentialFields: readonly ConfiguredFormField[];
  eligibilityQuestions: readonly EligibilityQuestionItem[];
  documentItems: readonly PreliminaryDocumentItem[];
  higherQualificationPolicy: HigherQualificationSubstitutionPolicy;
  declaration: DeclarationConfiguration;
}

export type ValidationErrorKey =
  | "required"
  | "invalid_date_format"
  | "future_date"
  | "invalid_mobile"
  | "mobile_not_verified"
  | "invalid_email"
  | "invalid_pin"
  | "invalid_option"
  | "min_address_length"
  | "eligibility_incomplete"
  | "invalid_mock_file_type"
  | "invalid_mock_file_size"
  | "declaration_required";

export interface SectionValidationResult {
  valid: boolean;
  fieldErrors: Record<string, ValidationErrorKey>;
}

export interface ApplicationPreviewSummary {
  courseName: string;
  courseCode: string;
  durationMr: string;
  durationEn: string;
  seatCapacity: number;
  personal: ApplicationPersonalData;
  calculatedAgeYears: number | null;
  residential: ApplicationResidentialData;
  eligibilityRows: readonly {
    order: number;
    criterionId: string;
    promptMr: string;
    promptEn: string;
    sourceTextMr: string;
    classification: RequirementClassification;
    answerDisplayMr: string;
    answerDisplayEn: string;
  }[];
  documentRows: readonly {
    id: string;
    titleMr: string;
    titleEn: string;
    status: PreliminaryDocumentItem["status"];
    attachment?: MockUploadedAttachment;
  }[];
  declarationAccepted: boolean;
}
