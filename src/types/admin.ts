import type { ApplicationStatusCode } from "./application-status";
import type { ProgrammeDefinition } from "./programme";

export interface AdminDashboardMetrics {
  selectedProgramme: ProgrammeDefinition;
  totalConfiguredProgrammes: number;
  totalCoursesForProgramme: number;
  totalListedCapacity: number;
  totalSyntheticApplications: number;
  submittedCount: number;
  underReviewCount: number;
  acceptedCount: number;
  rejectedCount: number;
  pendingScrutinyCount: number;
}

export interface CourseApplicationStatRow {
  srNo: number;
  courseCode: string;
  programmeCode: string;
  slug: string;
  courseName: string;
  durationMr: string;
  durationEn: string;
  seatCapacity: number;
  applicationLimit: number;
  receivedCount: number;
  submittedCount: number;
  underReviewCount: number;
  acceptedCount: number;
  rejectedCount: number;
  pendingScrutinyCount: number;
  registrationStatus: "OPEN" | "NOT_YET_OPEN" | "CLOSED";
  programmeRegistrationOpen?: boolean;
  courseRegistrationClosed?: boolean;
}

export interface ProgrammeMasterSummary {
  programmeCode: string;
  slug: string;
  type: ProgrammeDefinition["type"];
  nameMr: string;
  nameEn: string;
  departmentMr: string;
  departmentEn: string;
  courseCount: number;
  totalListedCapacity: number;
  syntheticApplicationCount: number;
  registrationStatus: "OPEN" | "NOT_YET_OPEN" | "CLOSED";
}

export type AdminApplicationStatusFilter = "ALL" | ApplicationStatusCode;
export type AdminApplicationSortField =
  | "reference"
  | "date"
  | "course"
  | "status";
export type AdminSortDirection = "asc" | "desc";

export interface AdminApplicationFilterCriteria {
  query: string;
  programmeCode: string;
  courseSlug: string;
  status: AdminApplicationStatusFilter;
  appliedDateIso: string;
}

export interface PaginatedResult<T> {
  items: readonly T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export type AdminNavSectionKey =
  | "dashboard"
  | "programmes"
  | "courses"
  | "applications"
  | "reports"
  | "users"
  | "settings";
