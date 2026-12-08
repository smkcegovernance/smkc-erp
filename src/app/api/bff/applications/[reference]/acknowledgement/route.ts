import {
  assertExternalApiMode,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
} from "@/lib/api/bff-helpers";
import { fetchExternalAcknowledgement } from "@/lib/api/public-api";

export async function GET(
  request: Request,
  context: { params: Promise<{ reference: string }> }
) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    const { reference } = await context.params;
    const result = await fetchExternalAcknowledgement(reference, correlationId);
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
