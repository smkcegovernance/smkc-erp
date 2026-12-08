import {
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import {
  verifyExternalDocument,
  type ExternalVerificationStatus,
} from "@/lib/api/admin-api";

export async function PUT(
  request: Request,
  context: { params: Promise<{ reference: string; document: string }> }
) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    assertSameOrigin(request, correlationId);
    const token = await requireBffSessionToken(correlationId);
    const { reference, document } = await context.params;
    const body = (await request.json()) as {
      status?: ExternalVerificationStatus;
      remarks?: string;
    };
    const result = await verifyExternalDocument(
      token,
      reference,
      document,
      body.status ?? "PENDING",
      String(body.remarks ?? ""),
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
