import "server-only";
import { timingSafeEqual } from "node:crypto";
import { BackendError } from "@/lib/backend/errors";

export const DEFAULT_MAX_JSON_BODY_BYTES = 1024 * 64; // 64 KiB

export function assertSameOriginRequest(request: Request): void {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host = request.headers.get("host");

  if (!host) {
    throw new BackendError({
      code: "UNAUTHORIZED_OPERATION",
      httpStatus: 403,
      messageEn: "Request host verification failed.",
      messageMr: "विनंती होस्ट पडताळणी अयशस्वी झाली.",
    });
  }

  const expectedOrigins = new Set([
    `http://${host}`,
    `https://${host}`,
  ]);

  if (origin) {
    if (!expectedOrigins.has(origin)) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 403,
        messageEn: "Cross-origin state-changing requests are not permitted.",
        messageMr: "बाह्य मूळ (cross-origin) वरून बदल करणाऱ्या विनंत्या अनुज्ञेय नाहीत.",
      });
    }
    return;
  }

  if (referer) {
    try {
      const refUrl = new URL(referer);
      if (!expectedOrigins.has(refUrl.origin)) {
        throw new BackendError({
          code: "UNAUTHORIZED_OPERATION",
          httpStatus: 403,
          messageEn: "Cross-origin referer is not permitted.",
          messageMr: "बाह्य संदर्भ (referer) अनुज्ञेय नाही.",
        });
      }
      return;
    } catch (err) {
      if (err instanceof BackendError) throw err;
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 403,
        messageEn: "Invalid request referer header.",
        messageMr: "अवैध संदर्भ शीर्षलेख (referer).",
      });
    }
  }

  throw new BackendError({
    code: "UNAUTHORIZED_OPERATION",
    httpStatus: 403,
    messageEn: "Origin or Referer header is required for state-changing requests.",
    messageMr: "बदल करणाऱ्या विनंतीसाठी Origin किंवा Referer शीर्षलेख आवश्यक आहे.",
  });
}

export function assertCsrfTokenMatches(
  expectedToken: string,
  providedHeaderToken: string | null
): void {
  if (!expectedToken || !providedHeaderToken) {
    throw new BackendError({
      code: "UNAUTHORIZED_OPERATION",
      httpStatus: 403,
      messageEn: "Missing CSRF verification token.",
      messageMr: "CSRF सुरक्षा टोकन उपलब्ध नाही.",
    });
  }

  const a = Buffer.from(expectedToken, "utf8");
  const b = Buffer.from(providedHeaderToken.trim(), "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new BackendError({
      code: "UNAUTHORIZED_OPERATION",
      httpStatus: 403,
      messageEn: "CSRF token verification failed.",
      messageMr: "CSRF सुरक्षा टोकन जुळत नाही.",
    });
  }
}

export async function parseStrictJsonBody(
  request: Request,
  maxBytes: number = DEFAULT_MAX_JSON_BODY_BYTES
): Promise<Record<string, unknown>> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new BackendError({
      code: "INVALID_REQUEST",
      httpStatus: 415,
      messageEn: "Content-Type must be application/json.",
      messageMr: "Content-Type हे application/json असणे आवश्यक आहे.",
    });
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declared = Number(contentLengthHeader);
    if (Number.isFinite(declared) && declared > maxBytes) {
      throw new BackendError({
        code: "INVALID_REQUEST",
        httpStatus: 413,
        messageEn: `Request payload exceeds maximum allowed size (${maxBytes} bytes).`,
        messageMr: `विनंतीचा आकार कमाल मर्यादेपेक्षा (${maxBytes} बाईट्स) जास्त आहे.`,
      });
    }
  }

  const rawText = await request.text();
  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    throw new BackendError({
      code: "INVALID_REQUEST",
      httpStatus: 413,
      messageEn: `Request payload exceeds maximum allowed size (${maxBytes} bytes).`,
      messageMr: `विनंतीचा आकार कमाल मर्यादेपेक्षा (${maxBytes} बाईट्स) जास्त आहे.`,
    });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new BackendError({
      code: "INVALID_REQUEST",
      httpStatus: 400,
      messageEn: "Malformed JSON request body.",
      messageMr: "अवैध JSON विनंती तपशील.",
    });
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new BackendError({
      code: "INVALID_REQUEST",
      httpStatus: 400,
      messageEn: "JSON body must be an object.",
      messageMr: "JSON तपशील ऑब्जेक्ट स्वरूपात असणे आवश्यक आहे.",
    });
  }

  return parsed as Record<string, unknown>;
}
