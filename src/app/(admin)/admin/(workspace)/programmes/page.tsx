import { redirect } from "next/navigation";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { ProgrammeMasterTable } from "@/components/admin/ProgrammeMasterTable";
import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import { getAdminPortalDataset } from "@/lib/admin/admin-portal-data";
import { fetchExternalDashboardReport } from "@/lib/api/admin-api";
import { getBffSessionToken } from "@/lib/api/bff-helpers";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import { fetchExternalProgrammes } from "@/lib/api/public-api";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface AdminProgrammesPageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function AdminProgrammesPage({
  searchParams,
}: AdminProgrammesPageProps) {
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
  let rows = dataset.programmeSummaries;

  if (dataMode === "external-api") {
    const token = await getBffSessionToken();
    if (!token) {
      redirect(`/admin/login?lang=${locale}&sessionExpired=1`);
    }

    try {
      const programmeResult = await fetchExternalProgrammes();
      rows = await Promise.all(
        programmeResult.data.map(async (programme) => {
          const reportResult = await fetchExternalDashboardReport(
            token,
            programme.programmeCode
          );
          return {
            programmeCode: programme.programmeCode,
            slug: programme.slug,
            type: programme.programmeType as typeof rows[number]["type"],
            nameMr: programme.nameMr,
            nameEn: programme.nameEn,
            departmentMr: "महिला व बालविकास विभाग / समाजविकास विभाग",
            departmentEn:
              "Women and Child Development Department / Social Development Department",
            courseCount: reportResult.data.totalCourses,
            totalListedCapacity: reportResult.data.totalListedCapacity,
            syntheticApplicationCount:
              reportResult.data.totalReceivedCount,
            registrationStatus: programme.registrationOpen
              ? ("OPEN" as const)
              : ("NOT_YET_OPEN" as const),
          };
        })
      );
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
    <ProgrammeMasterTable
      rows={rows}
      locale={locale}
      dict={dict}
      dataMode={dataMode}
    />
  );
}
