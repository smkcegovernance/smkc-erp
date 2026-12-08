import "server-only";
import { externalApiFetch } from "./client";

export type ExternalApplicationStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "ACCEPTED"
  | "REJECTED";

export type ExternalVerificationStatus =
  | "PENDING"
  | "VERIFIED"
  | "DISCREPANCY"
  | "NOT_APPLICABLE";

export interface ExternalCourseReportingRowDto {
  srNo?: number;
  courseCode: string;
  slug?: string;
  courseName?: string;
  courseNameMr?: string;
  courseNameEn?: string | null;
  listedSeatCapacity: number;
  receivedCount: number;
  submittedCount: number;
  underReviewCount: number;
  acceptedCount: number;
  rejectedCount: number;
  pendingScrutinyCount?: number;
  remainingSeats?: number;
}

export interface ExternalDashboardReportDto {
  programmeCode: string;
  totalCourses: number;
  totalListedCapacity: number;
  totalReceivedCount: number;
  submittedCount: number;
  underReviewCount: number;
  acceptedCount: number;
  rejectedCount: number;
  pendingScrutinyCount: number;
  courses: ExternalCourseReportingRowDto[];
}

export interface ExternalAdminApplicationSummaryDto {
  applicationId: number;
  applicationNumber: string;
  programmeCode: string;
  courseId: number;
  courseCode?: string;
  courseName?: string;
  applicantName: string;
  submittedAtIso: string;
  statusCode: ExternalApplicationStatus;
  decisionAtIso: string | null;
  rejectionReasonEn: string | null;
  rejectionReasonMr: string | null;
}

export interface ExternalAdminApplicationDetailDto {
  application: ExternalAdminApplicationSummaryDto;
  applicant: {
    fullName: string;
    genderCode: string;
    dateOfBirthIso: string;
    mobileNumber: string;
    emailAddress: string | null;
    highestEducationCode: string;
    addressLine: string;
    claimedCityCode: string;
    pinCode: string;
    residenceProofType: string;
  } | null;
  documents: Array<{
    appDocumentId: number;
    docRequirementId: string;
    normalizedFilename: string;
    detectedContentType: string;
    fileSizeBytes: number;
    sha256Digest: string;
    isApplicable: boolean;
  }>;
  eligibilityVerifications: Array<{
    itemId: string;
    verificationStatus: ExternalVerificationStatus;
    remarks: string;
  }>;
  documentVerifications: Array<{
    itemId: string;
    verificationStatus: ExternalVerificationStatus;
    remarks: string;
  }>;
  statusHistory: Array<{
    historyId: number;
    previousStatus: ExternalApplicationStatus | null;
    newStatus: ExternalApplicationStatus;
    occurredAtIso: string;
    actorId: string;
    reasonEn: string | null;
    reasonMr: string | null;
  }>;
  decision: {
    decisionCode: "ACCEPTED" | "REJECTED";
    decidedByUserId: string;
    decidedAtIso: string;
    rejectionReasonEn: string | null;
    rejectionReasonMr: string | null;
  } | null;
}

export async function fetchExternalDashboardReport(
  bearerToken: string,
  programmeCode = "SMKC-WCD-SKILL-2026",
  correlationId?: string
) {
  return externalApiFetch<ExternalDashboardReportDto>(
    `/api/v1/admin/dashboard?programmeCode=${encodeURIComponent(programmeCode)}`,
    {
      method: "GET",
      bearerToken,
      correlationId,
    }
  );
}

export async function fetchExternalAdminApplications(
  bearerToken: string,
  options?: { programmeCode?: string; status?: ExternalApplicationStatus },
  correlationId?: string
) {
  const params = new URLSearchParams();
  params.set("programmeCode", options?.programmeCode ?? "SMKC-WCD-SKILL-2026");
  if (options?.status) {
    params.set("status", options.status);
  }
  return externalApiFetch<ExternalAdminApplicationSummaryDto[]>(
    `/api/v1/admin/applications?${params.toString()}`,
    {
      method: "GET",
      bearerToken,
      correlationId,
    }
  );
}

export async function fetchExternalAdminApplicationDetail(
  bearerToken: string,
  reference: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalAdminApplicationDetailDto>(
    `/api/v1/admin/applications/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      bearerToken,
      correlationId,
    }
  );
}

export async function startExternalScrutiny(
  bearerToken: string,
  reference: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalAdminApplicationSummaryDto>(
    `/api/v1/admin/applications/${encodeURIComponent(reference)}/start-scrutiny`,
    {
      method: "POST",
      bearerToken,
      correlationId,
    }
  );
}

export async function verifyExternalEligibility(
  bearerToken: string,
  reference: string,
  criterionId: string,
  status: ExternalVerificationStatus,
  remarks: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalAdminApplicationDetailDto["eligibilityVerifications"][number]>(
    `/api/v1/admin/applications/${encodeURIComponent(reference)}/eligibility/${encodeURIComponent(criterionId)}`,
    {
      method: "PUT",
      bearerToken,
      body: { status, remarks },
      correlationId,
    }
  );
}

export async function verifyExternalDocument(
  bearerToken: string,
  reference: string,
  docRequirementId: string,
  status: ExternalVerificationStatus,
  remarks: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalAdminApplicationDetailDto["documentVerifications"][number]>(
    `/api/v1/admin/applications/${encodeURIComponent(reference)}/documents/${encodeURIComponent(docRequirementId)}`,
    {
      method: "PUT",
      bearerToken,
      body: { status, remarks },
      correlationId,
    }
  );
}

export async function acceptExternalApplication(
  bearerToken: string,
  reference: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalAdminApplicationSummaryDto>(
    `/api/v1/admin/applications/${encodeURIComponent(reference)}/accept`,
    {
      method: "POST",
      bearerToken,
      correlationId,
    }
  );
}

export async function rejectExternalApplication(
  bearerToken: string,
  reference: string,
  rejectionReason: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalAdminApplicationSummaryDto>(
    `/api/v1/admin/applications/${encodeURIComponent(reference)}/reject`,
    {
      method: "POST",
      bearerToken,
      body: { rejectionReason },
      correlationId,
    }
  );
}

export async function fetchExternalCourseReports(
  bearerToken: string,
  programmeCode = "SMKC-WCD-SKILL-2026",
  correlationId?: string
) {
  return externalApiFetch<ExternalCourseReportingRowDto[]>(
    `/api/v1/admin/reports/courses?programmeCode=${encodeURIComponent(programmeCode)}`,
    {
      method: "GET",
      bearerToken,
      correlationId,
    }
  );
}
