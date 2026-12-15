import {
  assertExternalApiMode,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import {
  fetchExternalCourseReports,
  fetchExternalProgrammeReport,
} from "@/lib/api/admin-api";

export async function GET(request: Request) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    const token = await requireBffSessionToken(correlationId);
    const url = new URL(request.url);
    const programmeCode =
      url.searchParams.get("programmeCode") ?? "SMKC-WCD-SKILL-2026";
    const format = url.searchParams.get("format");
    if (format === "csv" || format === "pdf") {
      const { getPortalApiConfig } = await import("@/lib/api/config");
      const cfg = getPortalApiConfig();
      const reportPath =
        format === "pdf"
          ? "/api/v1/admin/reports/courses.pdf"
          : "/api/v1/admin/reports/courses.csv";
      const upstream = await fetch(
        `${cfg.externalApiBaseUrl}${reportPath}?programmeCode=${encodeURIComponent(programmeCode)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "X-EP-Client-ID": cfg.portalClientId,
            "X-EP-Client-Secret": cfg.portalClientSecret,
            "x-correlation-id": correlationId,
          },
          cache: "no-store",
        }
      );
      return new Response(upstream.body, {
        status: upstream.status,
        headers: {
          "Content-Type":
            upstream.headers.get("Content-Type") ??
            (format === "pdf" ? "application/pdf" : "text/csv; charset=utf-8"),
          "Content-Disposition":
            upstream.headers.get("Content-Disposition") ??
            (format === "pdf"
              ? 'attachment; filename="smkc-course-report.pdf"'
              : 'attachment; filename="smkc-course-report.csv"'),
          "Cache-Control": "no-store",
        },
      });
    }
    const [courses, programme] = await Promise.all([
      fetchExternalCourseReports(token, programmeCode, correlationId),
      fetchExternalProgrammeReport(token, programmeCode, correlationId),
    ]);
    return bffJsonSuccess(
      { programme: programme.data, courses: courses.data },
      courses.correlationId
    );
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
