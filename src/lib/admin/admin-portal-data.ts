import {
  CONFIGURED_PROGRAMMES,
  DEFAULT_PROGRAMME_CODE,
} from "@/config/programme.config";
import { getAllCourseDetails } from "@/lib/courses/course-detail";
import {
  computeCourseApplicationBreakdown,
  computeProgrammeDashboardMetrics,
  computeProgrammeMasterSummaries,
} from "@/lib/admin/admin-portal-analytics";
import { getInitialAdminScrutinyRecords } from "@/lib/admin/scrutiny-data";
import { SYNTHETIC_TRACKING_RECORDS } from "@/mocks/application-fixtures";

export function getAdminPortalDataset(
  selectedProgrammeCode: string = DEFAULT_PROGRAMME_CODE
) {
  const courses = getAllCourseDetails();
  const metrics = computeProgrammeDashboardMetrics(
    CONFIGURED_PROGRAMMES,
    courses,
    SYNTHETIC_TRACKING_RECORDS,
    selectedProgrammeCode
  );
  const courseStats = computeCourseApplicationBreakdown(
    courses,
    SYNTHETIC_TRACKING_RECORDS,
    metrics.selectedProgramme.programmeCode
  );
  const programmeSummaries = computeProgrammeMasterSummaries(
    CONFIGURED_PROGRAMMES,
    courses,
    SYNTHETIC_TRACKING_RECORDS
  );

  return {
    programmes: CONFIGURED_PROGRAMMES,
    courses,
    applications: SYNTHETIC_TRACKING_RECORDS,
    scrutinyRecords: getInitialAdminScrutinyRecords(),
    metrics,
    courseStats,
    programmeSummaries,
  };
}
