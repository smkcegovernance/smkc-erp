import {
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
} from "@/lib/api/bff-helpers";
import { sendExternalRegistrationOtp } from "@/lib/api/public-api";

export async function POST(request: Request) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    assertSameOrigin(request, correlationId);
    const body = (await request.json()) as { mobileNumber?: string };
    const result = await sendExternalRegistrationOtp(
      String(body.mobileNumber ?? "").trim(),
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId, 202);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
