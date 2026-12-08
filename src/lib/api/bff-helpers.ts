import "server-only";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getPortalDataMode } from "./config";
import { PortalApiError } from "./errors";

export const EXTERNAL_API_SESSION_COOKIE = "smkc_ext_api_session";

export function assertExternalApiMode(correlationId: string): void {
  if (getPortalDataMode() !== "external-api") {
    throw new PortalApiError({
      code: "API_UNAVAILABLE",
      httpStatus: 503,
      messageEn:
        "External API BFF endpoint is inactive because portal mode is set to mock.",
      messageMr:
        "पोर्टल सध्या मॉक मोडमध्ये असल्यामुळे बाह्य API सेवा निष्क्रिय आहे.",
      correlationId,
    });
  }
}

export function extractCorrelationId(request: Request): string {
  const headerVal = request.headers.get("x-correlation-id")?.trim();
  return headerVal && headerVal.length > 0 ? headerVal : randomUUID();
}

export function assertSameOrigin(request: Request, correlationId: string): void {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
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

export async function getBffSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(EXTERNAL_API_SESSION_COOKIE)?.value ?? null;
}

export async function requireBffSessionToken(correlationId: string): Promise<string> {
  const token = await getBffSessionToken();
  if (!token) {
    throw new PortalApiError({
      code: "UNAUTHORIZED_OPERATION",
      httpStatus: 401,
      messageEn: "Administrative session is missing or expired. Please sign in again.",
      messageMr: "प्रशासकीय सत्र कालबाह्य झाले आहे. कृपया पुन्हा लॉगिन करा.",
      correlationId,
    });
  }
  return token;
}

export function bffJsonSuccess<T>(
  data: T,
  correlationId: string,
  status = 200
): NextResponse {
  return NextResponse.json(
    { ok: true, data, correlationId },
    {
      status,
      headers: {
        "x-correlation-id": correlationId,
        "Cache-Control": "no-store",
      },
    }
  );
}

export function bffJsonError(
  err: unknown,
  fallbackCorrelationId: string
): NextResponse {
  if (err instanceof PortalApiError) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: err.code,
          messageEn: err.messageEn,
          messageMr: err.messageMr,
          correlationId: err.correlationId ?? fallbackCorrelationId,
          fieldErrors: err.fieldErrors,
        },
      },
      {
        status: err.httpStatus,
        headers: {
          "x-correlation-id": err.correlationId ?? fallbackCorrelationId,
          "Cache-Control": "no-store",
        },
      }
    );
  }

  return NextResponse.json(
    {
      ok: false,
      error: {
        code: "INTERNAL_ERROR",
        messageEn: "An unexpected portal error occurred.",
        messageMr: "पोर्टलमध्ये अनपेक्षित तांत्रिक अडचण आली आहे.",
        correlationId: fallbackCorrelationId,
      },
    },
    {
      status: 500,
      headers: {
        "x-correlation-id": fallbackCorrelationId,
        "Cache-Control": "no-store",
      },
    }
  );
}
