import {
  assertExternalApiMode,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import {
  fetchExternalAdminApplications,
  type ExternalApplicationStatus,
} from "@/lib/api/admin-api";

export async function GET(request: Request) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    const token = await requireBffSessionToken(correlationId);
    const url = new URL(request.url);
    const programmeCode =
      url.searchParams.get("programmeCode") ?? "SMKC-WCD-SKILL-2026";
    const statusParam = url.searchParams.get("status");
    const status = statusParam
      ? (statusParam as ExternalApplicationStatus)
      : undefined;
    const result = await fetchExternalAdminApplications(
      token,
      { programmeCode, status },
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
