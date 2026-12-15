import {
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import { resetExternalAdminUserPassword } from "@/lib/api/admin-api";

export async function POST(
  request: Request,
  context: { params: Promise<{ userId: string }> }
) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    assertSameOrigin(request, correlationId);
    const token = await requireBffSessionToken(correlationId);
    const { userId } = await context.params;
    const body = await request.json();
    const result = await resetExternalAdminUserPassword(
      token,
      Number(userId),
      String(body?.newPassword ?? ""),
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
