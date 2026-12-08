import { redirect } from "next/navigation";
import { AdminDashboardView } from "@/components/admin/AdminDashboardView";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import { DEFAULT_PROGRAMME_CODE } from "@/config/programme.config";
import {
  computeCourseApplicationBreakdown,
  computeProgrammeDashboardMetrics,
} from "@/lib/admin/admin-portal-analytics";
import { getAdminPortalDataset } from "@/lib/admin/admin-portal-data";
import { fetchExternalAdminApplications } from "@/lib/api/admin-api";
import { mapExternalSummaryToScrutinyRecord } from "@/lib/api/admin-mapper";
import { getBffSessionToken } from "@/lib/api/bff-helpers";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import { getAllCourseDetails } from "@/lib/courses/course-detail";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";
import type { ApplicationTrackingRecord } from "@/types/application-status";

export const dynamic = "force-dynamic";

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
      const appsRes = await fetchExternalAdminApplications(token, {
        programmeCode: selectedProgrammeCode,
      });
      const courses = getAllCourseDetails();
      liveApps = appsRes.data.map(
        (s) => mapExternalSummaryToScrutinyRecord(s, courses).tracking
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

    const baseDataset = getAdminPortalDataset(selectedProgrammeCode);
    const metrics = computeProgrammeDashboardMetrics(
      baseDataset.programmes,
      baseDataset.courses,
      liveApps,
      selectedProgrammeCode
    );
    const courseStats = computeCourseApplicationBreakdown(
      baseDataset.courses,
      liveApps,
      selectedProgrammeCode
    );

    return (
      <AdminDashboardView
        locale={locale}
        dict={dict}
        programmes={baseDataset.programmes}
        courses={baseDataset.courses}
        applications={liveApps}
        metrics={metrics}
        courseStats={courseStats}
      />
    );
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
    />
  );
}
