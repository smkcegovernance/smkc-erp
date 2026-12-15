import {
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import {
  createExternalAdminUser,
  fetchExternalAdminUsers,
} from "@/lib/api/admin-api";

export async function GET(request: Request) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    const token = await requireBffSessionToken(correlationId);
    const result = await fetchExternalAdminUsers(token, correlationId);
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}

export async function POST(request: Request) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    assertSameOrigin(request, correlationId);
    const token = await requireBffSessionToken(correlationId);
    const body = await request.json();
    const result = await createExternalAdminUser(token, {
      username: String(body?.username ?? ""),
      displayNameMr: String(body?.displayNameMr ?? ""),
      displayNameEn: String(body?.displayNameEn ?? ""),
      departmentCode: String(body?.departmentCode ?? "WCD"),
      initialPassword: String(body?.initialPassword ?? ""),
      accountStatus: String(body?.accountStatus ?? "ACTIVE") as
        | "ACTIVE"
        | "DISABLED"
        | "LOCKED_TEMP"
        | "PASSWORD_RESET_REQUIRED",
      roles: Array.isArray(body?.roles) ? body.roles : [],
      allowedProgrammeCodes: Array.isArray(body?.allowedProgrammeCodes)
        ? body.allowedProgrammeCodes
        : [],
    }, correlationId);
    return bffJsonSuccess(result.data, result.correlationId, 201);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
