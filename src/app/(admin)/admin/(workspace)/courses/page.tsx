import { redirect } from "next/navigation";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { CourseMasterView } from "@/components/admin/CourseMasterView";
import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import { DEFAULT_PROGRAMME_CODE } from "@/config/programme.config";
import { getAdminPortalDataset } from "@/lib/admin/admin-portal-data";
import { fetchExternalCourseReports } from "@/lib/api/admin-api";
import { getBffSessionToken } from "@/lib/api/bff-helpers";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface AdminCoursesPageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function AdminCoursesPage({
  searchParams,
}: AdminCoursesPageProps) {
  const resolved = await searchParams;
  const { locale, dict } = await getServerLocaleContext(resolved.lang);
  const dataMode = getPortalDataMode();

  if (
    dataMode !== "external-api" &&
    !isDevelopmentFormPreviewEnabled()
  ) {
    return <AdminPreviewUnavailable locale={locale} dict={dict} />;
  }

  const dataset = getAdminPortalDataset();
  let courseStats = dataset.courseStats;

  if (dataMode === "external-api") {
    const token = await getBffSessionToken();
    if (!token) {
      redirect(`/admin/login?lang=${locale}&sessionExpired=1`);
    }

    try {
      const report = await fetchExternalCourseReports(
        token,
        DEFAULT_PROGRAMME_CODE
      );
      const reportBySlug = new Map(
        report.data.map((row) => [row.slug ?? "", row])
      );

      courseStats = dataset.courseStats.map((row) => {
        const live = reportBySlug.get(row.slug);
        if (!live) {
          return row;
        }

        return {
          ...row,
          seatCapacity: live.listedSeatCapacity,
          receivedCount: live.receivedCount,
          submittedCount: live.submittedCount,
          underReviewCount: live.underReviewCount,
          acceptedCount: live.acceptedCount,
          rejectedCount: live.rejectedCount,
          pendingScrutinyCount:
            live.pendingScrutinyCount ??
            live.submittedCount + live.underReviewCount,
          programmeRegistrationOpen:
            live.programmeRegistrationOpen ?? false,
          courseRegistrationClosed: live.permanentlyClosed ?? false,
          registrationStatus: live.registrationOpen ? "OPEN" : "CLOSED",
        };
      });
    } catch (err) {
      if (
        err instanceof PortalApiError &&
        (err.code === "UNAUTHORIZED_OPERATION" ||
          err.code === "FORBIDDEN_OPERATION")
      ) {
        redirect(`/admin/login?lang=${locale}&sessionExpired=1`);
      }

      return (
        <ApiServiceUnavailableNotice
          locale={locale}
          dict={dict}
          messageEn={err instanceof PortalApiError ? err.messageEn : undefined}
          messageMr={err instanceof PortalApiError ? err.messageMr : undefined}
          correlationId={
            err instanceof PortalApiError ? err.correlationId : undefined
          }
        />
      );
    }
  }

  return (
    <CourseMasterView
      courses={dataset.courses}
      courseStats={courseStats}
      locale={locale}
      dict={dict}
      registrationControlsEnabled={dataMode === "external-api"}
    />
  );
}
