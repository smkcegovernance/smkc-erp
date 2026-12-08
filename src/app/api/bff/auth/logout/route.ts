import {
  EXTERNAL_API_SESSION_COOKIE,
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
  getBffSessionToken,
} from "@/lib/api/bff-helpers";
import { logoutExternalAdmin } from "@/lib/api/auth-api";

export async function POST(request: Request) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    assertSameOrigin(request, correlationId);
    const token = await getBffSessionToken();
    if (token) {
      await logoutExternalAdmin(token, correlationId).catch(() => undefined);
    }
    const response = bffJsonSuccess({ authenticated: false }, correlationId);
    response.cookies.delete(EXTERNAL_API_SESSION_COOKIE);
    return response;
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
