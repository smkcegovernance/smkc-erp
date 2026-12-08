import {
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import { acceptExternalApplication } from "@/lib/api/admin-api";

export async function POST(
  request: Request,
  context: { params: Promise<{ reference: string }> }
) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    assertSameOrigin(request, correlationId);
    const token = await requireBffSessionToken(correlationId);
    const { reference } = await context.params;
    const result = await acceptExternalApplication(token, reference, correlationId);
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
