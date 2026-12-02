import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE_NAME, isSupportedLocale } from "@/translations";

export const LOCALE_HEADER_NAME = "x-smkc-locale";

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
    });
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|logos|images|icons|favicon.ico).*)",
  ],
};
