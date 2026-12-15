import "server-only";
import { externalApiFetch } from "./client";

export interface ExternalProgrammeDto {
  programmeCode: string;
  departmentCode: string;
  slug: string;
  programmeType: string;
  nameMr: string;
  nameEn: string;
  registrationOpen: boolean;
  registrationStatus: string;
  isActive: boolean;
}

export interface ExternalProgrammeSummaryDto {
  programme: ExternalProgrammeDto;
  courseCount: number;
  totalListedSeatCapacity: number;
}

export interface ExternalCourseSummaryDto {
  courseId: number;
  courseCode: string;
  programmeCode: string;
  srNo: number;
  slug: string;
  courseName: string;
  courseLabelMr: string;
  durationOriginal: string;
  durationDays: number;
  durationMr: string;
  durationEn: string;
  listedSeatCapacity: number;
  applicationLimit?: number;
  qualificationBlock?: string | null;
  isActive: boolean;
}

export interface ExternalCourseCriterionDto {
  criterionId: string;
  courseId: number;
  displayOrder: number;
  entryType: "criterion" | "note";
  requirementClass: "required_aavashyak" | "expected_apekshit" | "desirable_statement";
  marathiKeyword: string | null;
  rawLineMr: string;
  criterionTextMr: string;
  criterionTextEn: string | null;
  enReviewStatus: "pending_review" | "approved";
}

export interface ExternalDocumentRequirementDto {
  docRequirementId: string;
  courseId: number;
  documentCode: string;
  category: "identity_age" | "education" | "residence" | "other";
  requirementStatus:
    | "proposed_mandatory"
    | "optional"
    | "conditional"
    | "pending_confirmation";
  titleMr: string;
  titleEn: string;
  descriptionMr: string;
  descriptionEn: string;
  displayOrder: number;
}

export interface ExternalCourseDetailDto {
  course: ExternalCourseSummaryDto;
  criteria: ExternalCourseCriterionDto[];
  documentRequirements: ExternalDocumentRequirementDto[];
}

export interface ExternalCourseAvailabilityDto {
  courseSlug: string;
  isOpen: boolean;
  reasonCode: "OPEN" | "NOT_YET_OPEN" | "CAPACITY_EXHAUSTED";
}

export interface ExternalSubmitApplicationRequest {
  idempotencyKey: string;
  mobileVerificationChallengeId: string;
  programmeCode: string;
  courseSlug: string;
  applicant: {
    fullName: string;
    genderCode: string;
    dateOfBirthIso: string;
    mobileNumber: string;
    emailAddress?: string;
    highestEducationCode: string;
    addressLine: string;
    claimedCityCode: string;
    pinCode: string;
    residenceProofType: string;
  };
  eligibilityResponses: Array<{
    criterionId: string;
    answerCode: "yes" | "no" | "acknowledged" | "not_applicable";
    selectedEducationCode?: string;
  }>;
  documents: Array<{
    uploadId: string;
    docRequirementId: string;
    originalFileName: string;
    contentType: string;
    fileSizeBytes: number;
    sha256Digest: string;
    isApplicable?: boolean;
  }>;
  declarationAccepted: boolean;
}

export interface ExternalApplicationAcknowledgementDto {
  isDemonstration?: boolean;
  applicationNumber: string;
  programmeCode: string;
  programmeNameMr?: string;
  programmeNameEn?: string;
  courseCode: string;
  courseSlug?: string;
  courseName: string;
  applicantDisplayName: string;
  submittedAtIso: string;
  status: "SUBMITTED" | "UNDER_REVIEW" | "ACCEPTED" | "REJECTED";
  correlationId?: string;
}

export interface ExternalSubmitApplicationResponseDto {
  replayedFromIdempotency: boolean;
  acknowledgement: ExternalApplicationAcknowledgementDto;
}

export interface ExternalTrackingChallengeDto {
  challengeId: string;
  syntheticTestOtp?: string;
}

export interface ExternalApplicationTrackingDto {
  applicationNumber: string;
  programmeCode: string;
  courseCode: string;
  courseName: string;
  submittedAtIso: string;
  status: "SUBMITTED" | "UNDER_REVIEW" | "ACCEPTED" | "REJECTED";
  decisionAtIso: string | null;
  rejectionReasonEn: string | null;
  rejectionReasonMr: string | null;
  statusHistory: Array<{
    fromStatus: string | null;
    toStatus: string;
    changedAtIso: string;
    remarksEn: string | null;
    remarksMr: string | null;
  }>;
}

export interface ExternalHealthDto {
  status: string;
  apiVersion: string;
  databaseHealthy: boolean;
}

export interface ExternalContactDto {
  departmentCode: string;
  departmentNameMr: string;
  departmentNameEn: string;
  officeAddressMr: string | null;
  officeAddressEn: string | null;
  phone: string | null;
  email: string | null;
  helpdeskHours: string | null;
  detailsConfirmed: boolean;
}

export async function fetchExternalContact(correlationId?: string) {
  return externalApiFetch<ExternalContactDto>("/api/v1/contact", {
    method: "GET",
    correlationId,
  });
}

export async function fetchExternalHealth(correlationId?: string) {
  return externalApiFetch<ExternalHealthDto>("/api/v1/health", {
    method: "GET",
    correlationId,
  });
}

export async function fetchExternalProgrammes(correlationId?: string) {
  return externalApiFetch<ExternalProgrammeDto[]>("/api/v1/programmes", {
    method: "GET",
    correlationId,
  });
}

export async function fetchExternalProgrammeByCode(
  programmeCode: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalProgrammeSummaryDto>(
    `/api/v1/programmes/${encodeURIComponent(programmeCode)}`,
    {
      method: "GET",
      correlationId,
    }
  );
}

export async function fetchExternalProgrammeCourses(
  programmeCode: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalCourseSummaryDto[]>(
    `/api/v1/programmes/${encodeURIComponent(programmeCode)}/courses`,
    {
      method: "GET",
      correlationId,
    }
  );
}

export async function fetchExternalCourseDetail(
  slug: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalCourseDetailDto>(
    `/api/v1/courses/${encodeURIComponent(slug)}`,
    {
      method: "GET",
      correlationId,
    }
  );
}

export async function fetchExternalCourseAvailability(
  slug: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalCourseAvailabilityDto>(
    `/api/v1/courses/${encodeURIComponent(slug)}/availability`,
    {
      method: "GET",
      correlationId,
    }
  );
}

export async function submitExternalApplication(
  payload: ExternalSubmitApplicationRequest,
  correlationId?: string
) {
  return externalApiFetch<ExternalSubmitApplicationResponseDto>(
    "/api/v1/applications",
    {
      method: "POST",
      body: payload,
      correlationId,
    }
  );
}

export interface ExternalRegistrationOtpDto {
  challengeId: string;
  syntheticTestOtp?: string | null;
}

export async function sendExternalRegistrationOtp(
  mobileNumber: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalRegistrationOtpDto>(
    "/api/v1/applications/registration-otp",
    {
      method: "POST",
      body: { mobileNumber },
      correlationId,
    }
  );
}

export async function verifyExternalRegistrationOtp(
  payload: {
    mobileNumber: string;
    challengeId: string;
    otpCode: string;
  },
  correlationId?: string
) {
  return externalApiFetch<{
    challengeId: string;
    mobileVerified: boolean;
  }>("/api/v1/applications/registration-otp/verify", {
    method: "POST",
    body: payload,
    correlationId,
  });
}

export interface ExternalDocumentUploadDto {
  uploadId: string;
  docRequirementId: string;
  originalFileName: string;
  contentType: string;
  fileSizeBytes: number;
  sha256Digest: string;
}

export async function uploadExternalApplicationDocument(
  formData: FormData,
  correlationId?: string
) {
  return externalApiFetch<ExternalDocumentUploadDto>(
    "/api/v1/applications/documents/upload",
    {
      method: "POST",
      body: formData,
      correlationId,
    }
  );
}

export async function fetchExternalAcknowledgement(
  reference: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalApplicationAcknowledgementDto>(
    `/api/v1/applications/${encodeURIComponent(reference)}/acknowledgement`,
    {
      method: "GET",
      correlationId,
    }
  );
}

export async function requestExternalTrackingChallenge(
  applicationNumber: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalTrackingChallengeDto>(
    "/api/v1/applications/track/challenge",
    {
      method: "POST",
      body: { applicationNumber },
      correlationId,
    }
  );
}

export async function verifyAndTrackExternalApplication(
  input: {
    applicationNumber: string;
    challengeId: string;
    otpCode: string;
  },
  correlationId?: string
) {
  return externalApiFetch<ExternalApplicationTrackingDto>(
    "/api/v1/applications/track",
    {
      method: "POST",
      body: input,
      correlationId,
    }
  );
}
