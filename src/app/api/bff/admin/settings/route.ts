import {
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import {
  fetchExternalAdminSettings,
  updateExternalAdminSettings,
} from "@/lib/api/admin-api";

export async function GET(request: Request) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    const token = await requireBffSessionToken(correlationId);
    const url = new URL(request.url);
    const programmeCode =
      url.searchParams.get("programmeCode") ?? "SMKC-WCD-SKILL-2026";
    const result = await fetchExternalAdminSettings(
      token,
      programmeCode,
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}

export async function PUT(request: Request) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    assertSameOrigin(request, correlationId);
    const token = await requireBffSessionToken(correlationId);
    const body = (await request.json()) as { registrationOpen?: boolean };
    const result = await updateExternalAdminSettings(
      token,
      Boolean(body.registrationOpen),
      "SMKC-WCD-SKILL-2026",
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
