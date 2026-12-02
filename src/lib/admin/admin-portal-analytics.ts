import type {
  AdminApplicationFilterCriteria,
  AdminApplicationSortField,
  AdminDashboardMetrics,
  AdminSortDirection,
  CourseApplicationStatRow,
  PaginatedResult,
  ProgrammeMasterSummary,
} from "@/types/admin";
import type {
  ApplicationStatusCode,
  ApplicationTrackingRecord,
} from "@/types/application-status";
import type { CourseDetailViewModel } from "@/types/course";
import type { ProgrammeDefinition } from "@/types/programme";

/**
 * Derives dashboard KPIs strictly from configured programmes, validated Excel
 * courses, and the shared synthetic application fixture collection.
 */
export function computeProgrammeDashboardMetrics(
  programmes: readonly ProgrammeDefinition[],
  courses: readonly CourseDetailViewModel[],
  applications: readonly ApplicationTrackingRecord[],
  selectedProgrammeCode: string
): AdminDashboardMetrics {
  const selectedProgramme =
    programmes.find((p) => p.programmeCode === selectedProgrammeCode) ??
    programmes[0];

  if (!selectedProgramme) {
    throw new Error("No configured programmes found for dashboard metrics.");
  }

  const programmeCourses = courses.filter(
    (c) => c.programmeCode === selectedProgramme.programmeCode
  );
  const programmeApps = applications.filter(
    (a) => a.programmeCode === selectedProgramme.programmeCode
  );

  let submittedCount = 0;
  let underReviewCount = 0;
  let acceptedCount = 0;
  let rejectedCount = 0;

  for (const app of programmeApps) {
    switch (app.status) {
      case "SUBMITTED":
        submittedCount += 1;
        break;
      case "UNDER_REVIEW":
        underReviewCount += 1;
        break;
      case "ACCEPTED":
        acceptedCount += 1;
        break;
      case "REJECTED":
        rejectedCount += 1;
        break;
    }
  }

  return {
    selectedProgramme,
    totalConfiguredProgrammes: programmes.length,
    totalCoursesForProgramme: programmeCourses.length,
    totalListedCapacity: programmeCourses.reduce(
      (sum, c) => sum + c.seatCapacity,
      0
    ),
    totalSyntheticApplications: programmeApps.length,
    submittedCount,
    underReviewCount,
    acceptedCount,
    rejectedCount,
    pendingScrutinyCount: submittedCount + underReviewCount,
  };
}

/**
 * Produces course-wise capacity and synthetic application breakdown rows in
 * original Excel Sr. No. order. Preserves registration as NOT_YET_OPEN.
 */
export function computeCourseApplicationBreakdown(
  courses: readonly CourseDetailViewModel[],
  applications: readonly ApplicationTrackingRecord[],
  programmeCode: string
): CourseApplicationStatRow[] {
  const countsBySlug = new Map<
    string,
    Record<ApplicationStatusCode, number>
  >();

  for (const app of applications) {
    if (app.programmeCode !== programmeCode) continue;
    const bucket = countsBySlug.get(app.courseSlug) ?? {
      SUBMITTED: 0,
      UNDER_REVIEW: 0,
      ACCEPTED: 0,
      REJECTED: 0,
    };
    bucket[app.status] += 1;
    countsBySlug.set(app.courseSlug, bucket);
  }

  return [...courses]
    .filter((c) => c.programmeCode === programmeCode)
    .sort((a, b) => a.srNo - b.srNo)
    .map((course) => {
      const bucket = countsBySlug.get(course.slug) ?? {
        SUBMITTED: 0,
        UNDER_REVIEW: 0,
        ACCEPTED: 0,
        REJECTED: 0,
      };
      const receivedCount =
        bucket.SUBMITTED +
        bucket.UNDER_REVIEW +
        bucket.ACCEPTED +
        bucket.REJECTED;

      return {
        srNo: course.srNo,
        courseCode: course.courseCode,
        programmeCode: course.programmeCode,
        slug: course.slug,
        courseName: course.courseName,
        durationMr: course.durationMr,
        durationEn: course.durationEn,
        seatCapacity: course.seatCapacity,
        applicationLimit: course.applicationLimit,
        receivedCount,
        submittedCount: bucket.SUBMITTED,
        underReviewCount: bucket.UNDER_REVIEW,
        acceptedCount: bucket.ACCEPTED,
        rejectedCount: bucket.REJECTED,
        pendingScrutinyCount: bucket.SUBMITTED + bucket.UNDER_REVIEW,
        registrationStatus: "NOT_YET_OPEN" as const,
      };
    });
}

export function computeProgrammeMasterSummaries(
  programmes: readonly ProgrammeDefinition[],
  courses: readonly CourseDetailViewModel[],
  applications: readonly ApplicationTrackingRecord[]
): ProgrammeMasterSummary[] {
  return programmes.map((programme) => {
    const progCourses = courses.filter(
      (c) => c.programmeCode === programme.programmeCode
    );
    const progApps = applications.filter(
      (a) => a.programmeCode === programme.programmeCode
    );

    return {
      programmeCode: programme.programmeCode,
      slug: programme.slug,
      type: programme.type,
      nameMr: programme.nameMr,
      nameEn: programme.nameEn,
      departmentMr: programme.departmentMr,
      departmentEn: programme.departmentEn,
      courseCount: progCourses.length,
      totalListedCapacity: progCourses.reduce(
        (sum, c) => sum + c.seatCapacity,
        0
      ),
      syntheticApplicationCount: progApps.length,
      registrationStatus: "NOT_YET_OPEN",
    };
  });
}

export function normalizeAdminSearchQuery(rawQuery: string): string {
  return rawQuery.trim().replace(/\s+/g, " ").toLowerCase();
}

export function filterAdminApplications(
  records: readonly ApplicationTrackingRecord[],
  criteria: AdminApplicationFilterCriteria
): ApplicationTrackingRecord[] {
  const normalizedQuery = normalizeAdminSearchQuery(criteria.query);

  return records.filter((record) => {
    if (
      criteria.programmeCode !== "all" &&
      record.programmeCode !== criteria.programmeCode
    ) {
      return false;
    }

    if (
      criteria.courseSlug !== "all" &&
      record.courseSlug !== criteria.courseSlug
    ) {
      return false;
    }

    if (criteria.status !== "ALL" && record.status !== criteria.status) {
      return false;
    }

    if (
      criteria.appliedDateIso !== "all" &&
      record.appliedDateIso !== criteria.appliedDateIso
    ) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const searchable = [
        record.applicationNumber,
        record.syntheticApplicantName,
        record.courseName,
        record.courseCode,
        record.claimedCityEn ?? "",
        record.claimedCityMr ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return searchable.includes(normalizedQuery);
    }

    return true;
  });
}

const STATUS_SORT_ORDER: Record<ApplicationStatusCode, number> = {
  SUBMITTED: 1,
  UNDER_REVIEW: 2,
  ACCEPTED: 3,
  REJECTED: 4,
};

export function sortAdminApplications(
  records: readonly ApplicationTrackingRecord[],
  sortBy: AdminApplicationSortField,
  direction: AdminSortDirection
): ApplicationTrackingRecord[] {
  const factor = direction === "asc" ? 1 : -1;

  return [...records].sort((a, b) => {
    switch (sortBy) {
      case "reference":
        return (
          a.applicationNumber.localeCompare(b.applicationNumber) * factor
        );
      case "date":
        return (
          (a.appliedDateIso ?? "").localeCompare(b.appliedDateIso ?? "") *
          factor
        );
      case "course":
        return a.courseName.localeCompare(b.courseName) * factor;
      case "status":
        return (
          (STATUS_SORT_ORDER[a.status] - STATUS_SORT_ORDER[b.status]) * factor
        );
    }
  });
}

export function paginateAdminApplications<T>(
  records: readonly T[],
  requestedPage: number,
  pageSize: number
): PaginatedResult<T> {
  const safePageSize = Math.max(1, pageSize);
  const totalItems = records.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.max(1, Math.min(totalPages, requestedPage));
  const start = (currentPage - 1) * safePageSize;

  return {
    items: records.slice(start, start + safePageSize),
    totalItems,
    totalPages,
    currentPage,
    pageSize: safePageSize,
  };
}
