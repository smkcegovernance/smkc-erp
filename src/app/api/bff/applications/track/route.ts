import {
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
} from "@/lib/api/bff-helpers";
import { verifyAndTrackExternalApplication } from "@/lib/api/public-api";

export async function POST(request: Request) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    assertSameOrigin(request, correlationId);
    const body = (await request.json()) as {
      applicationNumber?: string;
      challengeId?: string;
      otpCode?: string;
    };
    const result = await verifyAndTrackExternalApplication(
      {
        applicationNumber: String(body.applicationNumber ?? ""),
        challengeId: String(body.challengeId ?? ""),
        otpCode: String(body.otpCode ?? ""),
      },
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
