import { redirect } from "next/navigation";
import { AdminModulePlaceholder } from "@/components/admin/AdminModulePlaceholder";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import { Card, CardHeader } from "@/components/common/Card";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import Link from "next/link";
import {
  fetchExternalCourseReports,
  fetchExternalProgrammeReport,
  type ExternalCourseReportingRowDto,
  type ExternalDashboardReportDto,
} from "@/lib/api/admin-api";
import { getBffSessionToken } from "@/lib/api/bff-helpers";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface AdminReportsPageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function AdminReportsPage({
  searchParams,
}: AdminReportsPageProps) {
  const resolved = await searchParams;
  const { locale, dict } = await getServerLocaleContext(resolved.lang);

  if (getPortalDataMode() === "external-api") {
    const token = await getBffSessionToken();
    if (!token) {
      redirect(`/admin/login?lang=${locale}&sessionExpired=1`);
    }

    let rows: ExternalCourseReportingRowDto[] = [];
    let programmeReport: ExternalDashboardReportDto | null = null;
    let redirectExpired = false;
    let apiFailed = false;
    let apiErr: PortalApiError | null = null;

    try {
      const [reportRes, programmeRes] = await Promise.all([
        fetchExternalCourseReports(token),
        fetchExternalProgrammeReport(token),
      ]);
      rows = reportRes.data;
      programmeReport = programmeRes.data;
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

    const numFmt = new Intl.NumberFormat(locale === "mr" ? "mr-IN" : "en-IN");

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <PageHeading
          eyebrow={dict.organization.department}
          title={dict.portalApi.apiReportsTitle}
          subtitle={dict.portalApi.apiReportsSubtitle}
          actions={
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <Link
                href="/api/bff/admin/reports?format=csv"
                className={`${ui.btn} ${ui.btnOutline}`}
              >
                {locale === "mr" ? "CSV डाउनलोड" : "Download CSV"}
              </Link>
              <Link
                href="/api/bff/admin/reports?format=pdf"
                className={`${ui.btn} ${ui.btnOutline}`}
              >
                {locale === "mr" ? "PDF डाउनलोड" : "Download PDF"}
              </Link>
            </div>
          }
        />

        {programmeReport ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "0.75rem",
            }}
          >
            {[
              [dict.adminPortal.courses.colCapacity, programmeReport.totalListedCapacity],
              [dict.adminPortal.dashboard.kpiApplicationsLabel, programmeReport.totalReceivedCount],
              [dict.adminPortal.dashboard.kpiSubmittedLabel, programmeReport.submittedCount],
              [dict.adminPortal.dashboard.kpiUnderReviewLabel, programmeReport.underReviewCount],
              [dict.adminPortal.dashboard.kpiAcceptedLabel, programmeReport.acceptedCount],
              [dict.adminPortal.dashboard.kpiRejectedLabel, programmeReport.rejectedCount],
            ].map(([label, value]) => (
              <Card key={String(label)}>
                <div style={{ fontSize: "0.75rem", color: "var(--smkc-text-secondary)" }}>
                  {label}
                </div>
                <strong style={{ fontSize: "1.5rem" }}>
                  {numFmt.format(Number(value))}
                </strong>
              </Card>
            ))}
          </div>
        ) : null}

        <Card elevated>
          <CardHeader title={dict.portalApi.apiReportsTitle} />
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "0.875rem",
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: "2px solid var(--smkc-border)",
                    textAlign: "left",
                  }}
                >
                  <th style={{ padding: "0.625rem" }}>
                    {dict.adminPortal.programmes.colCode}
                  </th>
                  <th style={{ padding: "0.625rem" }}>
                    {dict.adminPortal.programmes.colName}
                  </th>
                  <th style={{ padding: "0.625rem" }}>
                    {dict.adminPortal.courses.colCapacity}
                  </th>
                  <th style={{ padding: "0.625rem" }}>
                    {dict.adminPortal.dashboard.kpiApplicationsLabel}
                  </th>
                  <th style={{ padding: "0.625rem" }}>
                    {dict.adminPortal.dashboard.kpiSubmittedLabel}
                  </th>
                  <th style={{ padding: "0.625rem" }}>
                    {dict.adminPortal.dashboard.kpiUnderReviewLabel}
                  </th>
                  <th style={{ padding: "0.625rem" }}>
                    {dict.adminPortal.dashboard.kpiAcceptedLabel}
                  </th>
                  <th style={{ padding: "0.625rem" }}>
                    {dict.adminPortal.dashboard.kpiRejectedLabel}
                  </th>
                  <th style={{ padding: "0.625rem" }}>
                    {locale === "mr" ? "उरलेली क्षमता" : "Remaining Seats"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.courseCode}
                    style={{
                      borderBottom: "1px solid var(--smkc-border-subtle)",
                    }}
                  >
                    <td style={{ padding: "0.625rem", fontFamily: "monospace" }}>
                      {r.courseCode}
                    </td>
                    <td style={{ padding: "0.625rem" }}>
                      {locale === "mr"
                        ? (r.courseNameMr ?? r.courseName ?? r.courseCode)
                        : (r.courseNameEn ?? r.courseName ?? r.courseCode)}
                    </td>
                    <td style={{ padding: "0.625rem" }}>
                      {numFmt.format(r.listedSeatCapacity)}
                    </td>
                    <td style={{ padding: "0.625rem" }}>
                      {numFmt.format(r.receivedCount)}
                    </td>
                    <td style={{ padding: "0.625rem" }}>
                      {numFmt.format(r.submittedCount)}
                    </td>
                    <td style={{ padding: "0.625rem" }}>
                      {numFmt.format(r.underReviewCount)}
                    </td>
                    <td style={{ padding: "0.625rem" }}>
                      {numFmt.format(r.acceptedCount)}
                    </td>
                    <td style={{ padding: "0.625rem" }}>
                      {numFmt.format(r.rejectedCount)}
                    </td>
                    <td style={{ padding: "0.625rem" }}>
                      {numFmt.format(
                        r.remainingSeats ??
                          Math.max(0, r.listedSeatCapacity - r.receivedCount)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  }

  if (!isDevelopmentFormPreviewEnabled()) {
    return <AdminPreviewUnavailable locale={locale} dict={dict} />;
  }

  return (
    <AdminModulePlaceholder moduleKey="reports" locale={locale} dict={dict} />
  );
}
