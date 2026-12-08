import {
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import { rejectExternalApplication } from "@/lib/api/admin-api";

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
    const body = (await request.json()) as { rejectionReason?: string };
    const result = await rejectExternalApplication(
      token,
      reference,
      String(body.rejectionReason ?? ""),
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
