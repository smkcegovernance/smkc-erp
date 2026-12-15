import {
  assertExternalApiMode,
  bffJsonError,
  extractCorrelationId,
  requireBffSessionToken,
} from "@/lib/api/bff-helpers";
import { getPortalApiConfig } from "@/lib/api/config";

export async function GET(
  request: Request,
  context: { params: Promise<{ reference: string; document: string }> }
) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    const token = await requireBffSessionToken(correlationId);
    const { reference, document } = await context.params;
    const cfg = getPortalApiConfig();
    const upstream = await fetch(
      `${cfg.externalApiBaseUrl}/api/v1/admin/applications/${encodeURIComponent(reference)}/documents/${encodeURIComponent(document)}/download`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "X-EP-Client-ID": cfg.portalClientId,
          "X-EP-Client-Secret": cfg.portalClientSecret,
          "x-correlation-id": correlationId,
        },
        cache: "no-store",
      }
    );
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        "Content-Type":
          upstream.headers.get("Content-Type") ?? "application/octet-stream",
        "Content-Disposition":
          upstream.headers.get("Content-Disposition") ?? "inline",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
