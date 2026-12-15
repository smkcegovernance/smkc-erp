import {
  assertExternalApiMode,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
} from "@/lib/api/bff-helpers";
import { fetchExternalHealth } from "@/lib/api/public-api";
import { getPortalApiConfig } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";

export async function GET(request: Request) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    const apiConfig = getPortalApiConfig();
    if (!apiConfig.externalApiBaseUrl) {
      throw new PortalApiError({
        code: "API_UNAVAILABLE",
        httpStatus: 503,
        messageEn:
          "EXTERNAL_API_BASE_URL is missing. Configure the public HTTPS API origin in Vercel.",
        messageMr:
          "EXTERNAL_API_BASE_URL उपलब्ध नाही. Vercel मध्ये सार्वजनिक HTTPS API पत्ता कॉन्फिगर करा.",
        correlationId,
      });
    }
    if (!/^https:\/\/[^/]+/i.test(apiConfig.externalApiBaseUrl)) {
      throw new PortalApiError({
        code: "API_UNAVAILABLE",
        httpStatus: 503,
        messageEn:
          "EXTERNAL_API_BASE_URL must use a public HTTPS URL.",
        messageMr:
          "EXTERNAL_API_BASE_URL सार्वजनिक HTTPS URL असणे आवश्यक आहे.",
        correlationId,
      });
    }
    const result = await fetchExternalHealth(correlationId);
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
