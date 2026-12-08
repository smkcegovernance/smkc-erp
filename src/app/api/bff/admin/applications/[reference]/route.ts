import {
  assertExternalApiMode,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import { fetchExternalAdminApplicationDetail } from "@/lib/api/admin-api";

export async function GET(
  request: Request,
  context: { params: Promise<{ reference: string }> }
) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    const token = await requireBffSessionToken(correlationId);
    const { reference } = await context.params;
    const result = await fetchExternalAdminApplicationDetail(
      token,
      reference,
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
