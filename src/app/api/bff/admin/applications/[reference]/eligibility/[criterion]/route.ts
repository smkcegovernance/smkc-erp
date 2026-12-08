import {
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import {
  verifyExternalEligibility,
  type ExternalVerificationStatus,
} from "@/lib/api/admin-api";

export async function PUT(
  request: Request,
  context: { params: Promise<{ reference: string; criterion: string }> }
) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    assertSameOrigin(request, correlationId);
    const token = await requireBffSessionToken(correlationId);
    const { reference, criterion } = await context.params;
    const body = (await request.json()) as {
      status?: ExternalVerificationStatus;
      remarks?: string;
    };
    const result = await verifyExternalEligibility(
      token,
      reference,
      criterion,
      body.status ?? "PENDING",
      String(body.remarks ?? ""),
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
