import {
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import { updateExternalCourseRegistration } from "@/lib/api/admin-api";

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    assertSameOrigin(request, correlationId);
    const token = await requireBffSessionToken(correlationId);
    const { slug } = await context.params;
    const url = new URL(request.url);
    const body = (await request.json()) as { registrationOpen?: boolean };
    const result = await updateExternalCourseRegistration(
      token,
      slug,
      Boolean(body.registrationOpen),
      url.searchParams.get("programmeCode") ?? "SMKC-WCD-SKILL-2026",
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
