import { redirect } from "next/navigation";
import { AdminApplicationsView } from "@/components/admin/AdminApplicationsView";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import { getAdminPortalDataset } from "@/lib/admin/admin-portal-data";
import { fetchExternalAdminApplications } from "@/lib/api/admin-api";
import { mapExternalSummaryToScrutinyRecord } from "@/lib/api/admin-mapper";
import { getBffSessionToken } from "@/lib/api/bff-helpers";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import { getAllCourseDetails } from "@/lib/courses/course-detail";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";
import type { AdminApplicationStatusFilter } from "@/types/admin";
import type { ApplicationTrackingRecord } from "@/types/application-status";

export const dynamic = "force-dynamic";

interface AdminApplicationsPageProps {
  searchParams: Promise<{
    lang?: string | string[];
    status?: string | string[];
    course?: string | string[];
    programme?: string | string[];
    selected?: string | string[];
  }>;
}

function readSingleParam(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseInitialStatus(raw?: string): AdminApplicationStatusFilter {
  if (
    raw === "SUBMITTED" ||
    raw === "UNDER_REVIEW" ||
    raw === "ACCEPTED" ||
    raw === "REJECTED"
  ) {
    return raw;
  }
  return "ALL";
}

export default async function AdminApplicationsPage({
  searchParams,
}: AdminApplicationsPageProps) {
  const resolved = await searchParams;
  const { locale, dict } = await getServerLocaleContext(resolved.lang);
  const initialStatus = parseInitialStatus(readSingleParam(resolved.status));
  const initialCourseSlug = readSingleParam(resolved.course) ?? "all";
  const initialProgrammeCode = readSingleParam(resolved.programme) ?? "all";
  const initialSelectedRef = readSingleParam(resolved.selected) ?? "";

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
        programmeCode:
          initialProgrammeCode !== "all" ? initialProgrammeCode : undefined,
        status: initialStatus !== "ALL" ? initialStatus : undefined,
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

    const baseDataset = getAdminPortalDataset();

    return (
      <AdminApplicationsView
        key={`${initialStatus}|${initialCourseSlug}|${initialProgrammeCode}|${initialSelectedRef}`}
        applications={liveApps}
        programmes={baseDataset.programmes}
        courses={baseDataset.courses}
        locale={locale}
        dict={dict}
        initialStatus={initialStatus}
        initialCourseSlug={initialCourseSlug}
        initialProgrammeCode={initialProgrammeCode}
        initialSelectedRef={initialSelectedRef}
        dataMode="external-api"
      />
    );
  }

  if (!isDevelopmentFormPreviewEnabled()) {
    return <AdminPreviewUnavailable locale={locale} dict={dict} />;
  }

  const dataset = getAdminPortalDataset();

  return (
    <AdminApplicationsView
      key={`${initialStatus}|${initialCourseSlug}|${initialProgrammeCode}|${initialSelectedRef}`}
      applications={dataset.applications}
      programmes={dataset.programmes}
      courses={dataset.courses}
      locale={locale}
      dict={dict}
      initialStatus={initialStatus}
      initialCourseSlug={initialCourseSlug}
      initialProgrammeCode={initialProgrammeCode}
      initialSelectedRef={initialSelectedRef}
      dataMode="mock"
    />
  );
}
