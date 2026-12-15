import { PortalApiError } from "./errors";

export function assertSameOrigin(request: Request, correlationId: string): void {
  const origin = request.headers.get("origin");
  const rawHost =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const host = rawHost?.split(",")[0]?.trim() ?? null;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        throw new PortalApiError({
          code: "FORBIDDEN_OPERATION",
          httpStatus: 403,
          messageEn: "Cross-origin state-changing request is forbidden.",
          messageMr: "क्रॉस-ओरिजिन विनंती नाकारण्यात आली आहे.",
          correlationId,
        });
      }
    } catch (err) {
      if (err instanceof PortalApiError) {
        throw err;
      }
      throw new PortalApiError({
        code: "FORBIDDEN_OPERATION",
        httpStatus: 403,
        messageEn: "Invalid request origin.",
        messageMr: "अवैध विनंती स्रोत.",
        correlationId,
      });
    }
  }
}
