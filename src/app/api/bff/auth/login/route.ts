import {
  EXTERNAL_API_SESSION_COOKIE,
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
} from "@/lib/api/bff-helpers";
import { loginExternalAdmin } from "@/lib/api/auth-api";

export async function POST(request: Request) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    assertSameOrigin(request, correlationId);
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };
    const result = await loginExternalAdmin(
      String(body.username ?? ""),
      String(body.password ?? ""),
      correlationId
    );
    const response = bffJsonSuccess(
      {
        authenticated: true,
        user: result.data.user,
      },
      result.correlationId
    );
    response.cookies.set(EXTERNAL_API_SESSION_COOKIE, result.data.token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 8 * 60 * 60,
    });
    return response;
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
