import {
  assertExternalApiMode,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import { fetchExternalDashboardReport } from "@/lib/api/admin-api";

export async function GET(request: Request) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    const token = await requireBffSessionToken(correlationId);
    const url = new URL(request.url);
    const programmeCode =
      url.searchParams.get("programmeCode") ?? "SMKC-WCD-SKILL-2026";
    const result = await fetchExternalDashboardReport(
      token,
      programmeCode,
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
