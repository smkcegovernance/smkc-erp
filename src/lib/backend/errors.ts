export type BackendErrorCode =
  | "INVALID_REQUEST"
  | "UNKNOWN_PROGRAMME"
  | "UNKNOWN_COURSE"
  | "PROGRAMME_COURSE_MISMATCH"
  | "INVALID_APPLICATION_REFERENCE"
  | "REGISTRATION_UNAVAILABLE"
  | "CAPACITY_EXHAUSTED"
  | "VALIDATION_FAILED"
  | "DUPLICATE_IDEMPOTENCY_CONFLICT"
  | "INVALID_STATUS_TRANSITION"
  | "MISSING_REJECTION_REASON"
  | "UNAUTHORIZED_OPERATION"
  | "REPOSITORY_FAILURE"
  | "TRANSACTION_FAILURE"
  | "UNRESOLVED_MANDATORY_POLICY";

export interface BackendErrorOptions {
  code: BackendErrorCode;
  messageEn: string;
  messageMr: string;
  httpStatus?: number;
  fieldErrors?: Record<string, string>;
  cause?: unknown;
}

const DEFAULT_HTTP_STATUS: Record<BackendErrorCode, number> = {
  INVALID_REQUEST: 400,
  UNKNOWN_PROGRAMME: 404,
  UNKNOWN_COURSE: 404,
  PROGRAMME_COURSE_MISMATCH: 400,
  INVALID_APPLICATION_REFERENCE: 404,
  REGISTRATION_UNAVAILABLE: 403,
  CAPACITY_EXHAUSTED: 409,
  VALIDATION_FAILED: 422,
  DUPLICATE_IDEMPOTENCY_CONFLICT: 409,
  INVALID_STATUS_TRANSITION: 409,
  MISSING_REJECTION_REASON: 422,
  UNAUTHORIZED_OPERATION: 403,
  REPOSITORY_FAILURE: 500,
  TRANSACTION_FAILURE: 500,
  UNRESOLVED_MANDATORY_POLICY: 503,
};

/**
 * Structured server-side error used across Phase 2 services and route handlers.
 * Public serialization strictly omits stack traces, file paths, and internal causes.
 */
export class BackendError extends Error {
  readonly code: BackendErrorCode;
  readonly httpStatus: number;
  readonly messageEn: string;
  readonly messageMr: string;
  readonly fieldErrors?: Record<string, string>;

  constructor(options: BackendErrorOptions) {
    super(options.messageEn, { cause: options.cause });
    this.name = "BackendError";
    this.code = options.code;
    this.httpStatus = options.httpStatus ?? DEFAULT_HTTP_STATUS[options.code];
    this.messageEn = options.messageEn;
    this.messageMr = options.messageMr;
    this.fieldErrors = options.fieldErrors;
  }

  toPublicErrorPayload(): {
    ok: false;
    error: {
      code: BackendErrorCode;
      messageEn: string;
      messageMr: string;
      fieldErrors?: Record<string, string>;
    };
  } {
    return {
      ok: false,
      error: {
        code: this.code,
        messageEn: this.messageEn,
        messageMr: this.messageMr,
        ...(this.fieldErrors ? { fieldErrors: this.fieldErrors } : {}),
      },
    };
  }
}

export function normalizeToPublicBackendError(error: unknown): BackendError {
  if (error instanceof BackendError) {
    return error;
  }

  return new BackendError({
    code: "REPOSITORY_FAILURE",
    messageEn:
      "An internal server processing error occurred. No state changes were persisted.",
    messageMr:
      "सर्व्हर प्रक्रियेदरम्यान तांत्रिक अडचण आली. कोणताही बदल जतन करण्यात आलेला नाही.",
    cause: error,
  });
}
