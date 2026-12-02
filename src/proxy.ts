import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE_NAME, isSupportedLocale } from "@/translations";

export const LOCALE_HEADER_NAME = "x-smkc-locale";

export function buildContentSecurityPolicy(isDev: boolean): string {
  const scriptSrc = isDev
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'";

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
    scriptSrc,
    "connect-src 'self'",
  ].join("; ");
}

export function applySecurityHeaders(
  response: NextResponse,
  request: NextRequest
): NextResponse {
  const isProd = process.env.NODE_ENV === "production";
  const isDev = process.env.NODE_ENV === "development";

  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  response.headers.set(
    "Content-Security-Policy",
    buildContentSecurityPolicy(isDev)
  );

  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (isProd && (forwardedProto === "https" || request.nextUrl.protocol === "https:")) {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
  }

  return response;
}

export function proxy(request: NextRequest) {
  const queryLang = request.nextUrl.searchParams.get("lang") ?? undefined;
  const cookieLang = request.cookies.get(LOCALE_COOKIE_NAME)?.value;

  const resolvedLocale = isSupportedLocale(queryLang)
    ? queryLang
    : isSupportedLocale(cookieLang)
      ? cookieLang
      : "mr";

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(LOCALE_HEADER_NAME, resolvedLocale);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  if (isSupportedLocale(queryLang) && queryLang !== cookieLang) {
    response.cookies.set(LOCALE_COOKIE_NAME, queryLang, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
    });
  }

  return applySecurityHeaders(response, request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|logos|images|icons|favicon.ico).*)",
  ],
};
