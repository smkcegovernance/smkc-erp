import {
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import { updateExternalAdminUserStatus } from "@/lib/api/admin-api";

export async function PUT(
  request: Request,
  context: { params: Promise<{ userId: string }> }
) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    assertSameOrigin(request, correlationId);
    const token = await requireBffSessionToken(correlationId);
    const { userId } = await context.params;
    const body = (await request.json()) as { accountStatus?: string };
    const result = await updateExternalAdminUserStatus(
      token,
      Number(userId),
      String(body.accountStatus ?? ""),
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
