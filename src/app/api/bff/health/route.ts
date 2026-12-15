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
    if (
      !apiConfig.portalClientId ||
      !apiConfig.portalClientSecret
    ) {
      throw new PortalApiError({
        code: "API_UNAVAILABLE",
        httpStatus: 503,
        messageEn:
          "EXTERNAL_API_PORTAL_CLIENT_ID or EXTERNAL_API_PORTAL_CLIENT_SECRET is missing in Vercel.",
        messageMr:
          "Vercel मध्ये EXTERNAL_API_PORTAL_CLIENT_ID किंवा EXTERNAL_API_PORTAL_CLIENT_SECRET उपलब्ध नाही.",
        correlationId,
      });
    }
    const credentialController = new AbortController();
    const credentialTimer = setTimeout(
      () => credentialController.abort(),
      apiConfig.timeoutMs
    );
    let credentialProbe: Response;
    try {
      credentialProbe = await fetch(
        `${apiConfig.externalApiBaseUrl}/api/v1/applications/track/challenge`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-EP-Client-ID": apiConfig.portalClientId,
            "X-EP-Client-Secret": apiConfig.portalClientSecret,
            "X-Correlation-ID": correlationId,
          },
          body: JSON.stringify({ applicationNumber: "HEALTH-PROBE" }),
          cache: "no-store",
          signal: credentialController.signal,
        }
      );
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        throw new PortalApiError({
          code: "API_TIMEOUT",
          httpStatus: 504,
          correlationId,
        });
      }
      const cause = err instanceof Error
        ? (err as Error & { cause?: { code?: string; errno?: string } }).cause
        : undefined;
      const transportCode =
        cause?.code ??
        cause?.errno ??
        (err instanceof Error ? err.name : "UNKNOWN_TRANSPORT_ERROR");
      throw new PortalApiError({
        code: "API_UNAVAILABLE",
        httpStatus: 503,
        messageEn:
          `Vercel could not establish an HTTPS connection to the apismkc host. Transport error: ${transportCode}. Verify DNS, port 5443, TLS certificate, and Windows firewall.`,
        messageMr:
          `Vercel ला apismkc सर्व्हरशी HTTPS जोडणी करता आली नाही. Transport त्रुटी: ${transportCode}. सार्वजनिक DNS, port 5443, TLS प्रमाणपत्र आणि Windows firewall तपासा.`,
        correlationId,
      });
    } finally {
      clearTimeout(credentialTimer);
    }

    if (credentialProbe.status === 401) {
      throw new PortalApiError({
        code: "PORTAL_UNAUTHORIZED",
        httpStatus: 503,
        messageEn:
          "Vercel portal credentials do not match apismkc Web.config Ep_PortalClientSecretHash.",
        messageMr:
          "Vercel ची पोर्टल माहिती apismkc Web.config मधील Ep_PortalClientSecretHash शी जुळत नाही.",
        correlationId,
      });
    }
    const result = await fetchExternalHealth(correlationId);
    return bffJsonSuccess(result.data, result.correlationId);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
