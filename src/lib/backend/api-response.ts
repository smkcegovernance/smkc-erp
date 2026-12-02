import "server-only";
import { NextResponse } from "next/server";
import {
  BackendError,
  normalizeToPublicBackendError,
} from "@/lib/backend/errors";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";

export function apiSuccess<TData>(data: TData, status: number = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function apiError(error: unknown) {
  const normalized = normalizeToPublicBackendError(error);
  return NextResponse.json(normalized.toPublicErrorPayload(), {
    status: normalized.httpStatus,
  });
}

/**
 * Enforces fail-closed restriction on administrative/test-preview API routes
 * outside explicit local development mode. Never trusts client headers or query params.
 */
export function assertDevelopmentApiPreviewEnabled() {
  if (!isDevelopmentFormPreviewEnabled()) {
    throw new BackendError({
      code: "UNAUTHORIZED_OPERATION",
      httpStatus: 403,
      messageEn:
        "Administrative and demonstration backend endpoints are disabled outside local development mode until Phase 3 authentication is implemented.",
      messageMr:
        "टप्पा ३ सुरक्षा व प्रमाणीकरण पूर्ण होईपर्यंत प्रशासकीय व प्रात्यक्षिक API सेवा बंद आहेत.",
    });
  }
}
