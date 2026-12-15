import "server-only";
import { randomUUID } from "node:crypto";
import { getPortalApiConfig } from "./config";
import { PortalApiError } from "./errors";

export interface ExternalApiRequestOptions {
  method?: "GET" | "POST" | "PUT";
  body?: unknown;
  bearerToken?: string | null;
  correlationId?: string;
  callerContext?: string;
  timeoutMs?: number;
  baseUrlOverride?: string;
}

interface ApiEnvelope<T> {
  ok?: boolean;
  data?: T;
  error?: {
    code?: string;
    messageEn?: string;
    messageMr?: string;
    correlationId?: string;
    fieldErrors?: Record<string, string>;
  };
}

export async function externalApiFetch<T>(
  path: string,
  options: ExternalApiRequestOptions = {}
): Promise<{ data: T; correlationId: string }> {
  const cfg = getPortalApiConfig();
  const baseUrl = options.baseUrlOverride ?? cfg.externalApiBaseUrl;

  if (!baseUrl) {
    throw new PortalApiError({
      code: "API_UNAVAILABLE",
      httpStatus: 503,
      messageEn: "External API base URL is not configured.",
      messageMr: "बाह्य API सर्व्हरचा पत्ता कॉन्फिगर केलेला नाही.",
    });
  }

  const correlationId = options.correlationId ?? randomUUID();
  const timeoutMs = options.timeoutMs ?? cfg.timeoutMs;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const headers: Record<string, string> = {
    "x-correlation-id": correlationId,
    accept: "application/json",
  };
  if (cfg.portalClientId && cfg.portalClientSecret) {
    headers["x-ep-client-id"] = cfg.portalClientId;
    headers["x-ep-client-secret"] = cfg.portalClientSecret;
  }
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  if (options.body !== undefined && !isFormData) {
    headers["content-type"] = "application/json";
  }
  if (options.bearerToken) {
    headers.authorization = `Bearer ${options.bearerToken}`;
  }
  if (options.callerContext) {
    headers["x-smkc-caller-context"] = options.callerContext;
  }

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: options.method ?? "GET",
      headers,
      body:
        options.body !== undefined
          ? isFormData
            ? (options.body as FormData)
            : JSON.stringify(options.body)
          : undefined,
      cache: "no-store",
      signal: controller.signal,
    });

    const parsed = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;
    if (!parsed || typeof parsed !== "object") {
      throw new PortalApiError({
        code: "MALFORMED_API_RESPONSE",
        correlationId,
      });
    }

    if (!response.ok || parsed.ok !== true || parsed.data === undefined) {
      throw new PortalApiError({
        code: parsed.error?.code ?? "API_UNAVAILABLE",
        httpStatus: response.status,
        messageEn: parsed.error?.messageEn,
        messageMr: parsed.error?.messageMr,
        correlationId: parsed.error?.correlationId ?? correlationId,
        fieldErrors: parsed.error?.fieldErrors,
      });
    }

    return { data: parsed.data, correlationId };
  } catch (err) {
    if (err instanceof PortalApiError) {
      throw err;
    }
    if (err instanceof Error && err.name === "AbortError") {
      throw new PortalApiError({
        code: "API_TIMEOUT",
        correlationId,
      });
    }
    const transportError =
      err instanceof Error
        ? (err as Error & { cause?: { code?: string; errno?: string } }).cause
        : undefined;
    const transportCode =
      transportError?.code ??
      transportError?.errno ??
      (err instanceof Error ? err.name : undefined);
    if (transportCode) {
      throw new PortalApiError({
        code: "API_UNAVAILABLE",
        httpStatus: 503,
        messageEn: `Vercel could not connect to the apismkc host. Transport error: ${transportCode}.`,
        messageMr: `Vercel ला apismkc सर्व्हरशी जोडणी करता आली नाही. Transport त्रुटी: ${transportCode}.`,
        correlationId,
      });
    }
    throw new PortalApiError({
      code: "API_UNAVAILABLE",
      correlationId,
    });
  } finally {
    clearTimeout(timer);
  }
}
