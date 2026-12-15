import { redirect } from "next/navigation";
import { AdminDashboardView } from "@/components/admin/AdminDashboardView";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import { DEFAULT_PROGRAMME_CODE } from "@/config/programme.config";
import { getAdminPortalDataset } from "@/lib/admin/admin-portal-data";
import {
  fetchExternalAdminApplications,
  fetchExternalDashboardReport,
} from "@/lib/api/admin-api";
import { mapExternalSummaryToScrutinyRecord } from "@/lib/api/admin-mapper";
import { getBffSessionToken } from "@/lib/api/bff-helpers";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import { getAllCourseDetails } from "@/lib/courses/course-detail";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";
import type { ApplicationTrackingRecord } from "@/types/application-status";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface AdminDashboardPageProps {
  searchParams: Promise<{
    lang?: string | string[];
    programme?: string | string[];
  }>;
}

export default async function AdminDashboardPage({
  searchParams,
}: AdminDashboardPageProps) {
  const resolved = await searchParams;
  const { locale, dict } = await getServerLocaleContext(resolved.lang);
  const programmeParam = Array.isArray(resolved.programme)
    ? resolved.programme[0]
    : resolved.programme;
  const selectedProgrammeCode = programmeParam ?? DEFAULT_PROGRAMME_CODE;

  if (getPortalDataMode() === "external-api") {
    const token = await getBffSessionToken();
    if (!token) {
      redirect(`/admin/login?lang=${locale}&sessionExpired=1`);
    }

    let liveApps: ApplicationTrackingRecord[] = [];
    let redirectExpired = false;
    let apiFailed = false;
    let apiErr: PortalApiError | null = null;

    try {
      const [appsRes, reportRes] = await Promise.all([
        fetchExternalAdminApplications(token, {
          programmeCode: selectedProgrammeCode,
        }),
        fetchExternalDashboardReport(token, selectedProgrammeCode),
      ]);
      const courses = getAllCourseDetails();
      liveApps = appsRes.data.map(
        (s) => mapExternalSummaryToScrutinyRecord(s, courses).tracking
      );
      return ReportedDashboard(
        reportRes.data,
        liveApps,
        selectedProgrammeCode,
        locale,
        dict
      );
    } catch (err) {
      if (
        err instanceof PortalApiError &&
        (err.code === "UNAUTHORIZED_OPERATION" ||
          err.code === "FORBIDDEN_OPERATION")
      ) {
        redirectExpired = true;
      } else {
        apiFailed = true;
        apiErr = err instanceof PortalApiError ? err : null;
      }
    }

    if (redirectExpired) {
      redirect(`/admin/login?lang=${locale}&sessionExpired=1`);
    }
    if (apiFailed) {
      return (
        <ApiServiceUnavailableNotice
          locale={locale}
          dict={dict}
          messageEn={apiErr?.messageEn}
          messageMr={apiErr?.messageMr}
          correlationId={apiErr?.correlationId}
        />
      );
    }

  }

  if (!isDevelopmentFormPreviewEnabled()) {
    return <AdminPreviewUnavailable locale={locale} dict={dict} />;
  }

  const dataset = getAdminPortalDataset(programmeParam);

  return (
    <AdminDashboardView
      locale={locale}
      dict={dict}
      programmes={dataset.programmes}
      courses={dataset.courses}
      applications={dataset.applications}
      metrics={dataset.metrics}
      courseStats={dataset.courseStats}
      dataMode="mock"
    />
  );
}

function ReportedDashboard(
  report: Awaited<
    ReturnType<typeof fetchExternalDashboardReport>
  >["data"],
  liveApps: ApplicationTrackingRecord[],
  selectedProgrammeCode: string,
  locale: "mr" | "en",
  dict: Awaited<ReturnType<typeof getServerLocaleContext>>["dict"]
) {
  const baseDataset = getAdminPortalDataset(selectedProgrammeCode);
  const selectedProgramme =
    baseDataset.programmes.find(
      (programme) => programme.programmeCode === selectedProgrammeCode
    ) ?? baseDataset.programmes[0]!;
  const reportBySlug = new Map(
    report.courses.map((course) => [course.slug ?? "", course])
  );

  const metrics = {
    selectedProgramme,
    totalConfiguredProgrammes: baseDataset.programmes.length,
    totalCoursesForProgramme: report.totalCourses,
    totalListedCapacity: report.totalListedCapacity,
    totalSyntheticApplications: report.totalReceivedCount,
    submittedCount: report.submittedCount,
    underReviewCount: report.underReviewCount,
    acceptedCount: report.acceptedCount,
    rejectedCount: report.rejectedCount,
    pendingScrutinyCount: report.pendingScrutinyCount,
  };

  const courseStats = baseDataset.courses
    .filter((course) => course.programmeCode === selectedProgrammeCode)
    .map((course) => {
      const live = reportBySlug.get(course.slug);
      return {
        srNo: course.srNo,
        courseCode: course.courseCode,
        programmeCode: course.programmeCode,
        slug: course.slug,
        courseName: course.courseName,
        durationMr: course.durationMr,
        durationEn: course.durationEn,
        seatCapacity: live?.listedSeatCapacity ?? course.seatCapacity,
        applicationLimit: live?.listedSeatCapacity ?? course.applicationLimit,
        receivedCount: live?.receivedCount ?? 0,
        submittedCount: live?.submittedCount ?? 0,
        underReviewCount: live?.underReviewCount ?? 0,
        acceptedCount: live?.acceptedCount ?? 0,
        rejectedCount: live?.rejectedCount ?? 0,
        pendingScrutinyCount:
          live?.pendingScrutinyCount ??
          (live?.submittedCount ?? 0) + (live?.underReviewCount ?? 0),
        programmeRegistrationOpen: live?.programmeRegistrationOpen ?? false,
        courseRegistrationClosed: live?.permanentlyClosed ?? false,
        registrationStatus: live?.registrationOpen
          ? ("OPEN" as const)
          : ("CLOSED" as const),
      };
    });

  return (
    <AdminDashboardView
      locale={locale}
      dict={dict}
      programmes={baseDataset.programmes}
      courses={baseDataset.courses}
      applications={liveApps}
      metrics={metrics}
      courseStats={courseStats}
      dataMode="external-api"
    />
  );
}
