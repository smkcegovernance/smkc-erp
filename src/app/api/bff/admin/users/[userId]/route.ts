import {
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import { updateExternalAdminUser } from "@/lib/api/admin-api";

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
    const body = await request.json();
    const result = await updateExternalAdminUser(
      token,
      Number(userId),
      {
        displayNameMr: String(body?.displayNameMr ?? ""),
        displayNameEn: String(body?.displayNameEn ?? ""),
        departmentCode: String(body?.departmentCode ?? "WCD"),
        accountStatus: String(body?.accountStatus ?? "ACTIVE") as
          | "ACTIVE"
          | "DISABLED"
          | "LOCKED_TEMP"
          | "PASSWORD_RESET_REQUIRED",
        roles: Array.isArray(body?.roles) ? body.roles : [],
        allowedProgrammeCodes: Array.isArray(body?.allowedProgrammeCodes)
          ? body.allowedProgrammeCodes
          : [],
      },
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
