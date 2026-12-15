import {
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
} from "@/lib/api/bff-helpers";
import { verifyExternalRegistrationOtp } from "@/lib/api/public-api";

export async function POST(request: Request) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    assertSameOrigin(request, correlationId);
    const body = (await request.json()) as {
      mobileNumber?: string;
      challengeId?: string;
      otpCode?: string;
    };
    const result = await verifyExternalRegistrationOtp(
      {
        mobileNumber: String(body.mobileNumber ?? "").trim(),
        challengeId: String(body.challengeId ?? "").trim(),
        otpCode: String(body.otpCode ?? "").trim(),
      },
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
