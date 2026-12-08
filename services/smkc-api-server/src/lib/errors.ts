export type ApiErrorCode =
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
  | "FORBIDDEN_OPERATION"
  | "RATE_LIMIT_EXCEEDED"
  | "DATABASE_UNAVAILABLE"
  | "TRANSACTION_FAILURE"
  | "UNRESOLVED_MANDATORY_POLICY";

const STATUS_MAP: Record<ApiErrorCode, number> = {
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
  UNAUTHORIZED_OPERATION: 401,
  FORBIDDEN_OPERATION: 403,
  RATE_LIMIT_EXCEEDED: 429,
  DATABASE_UNAVAILABLE: 503,
  TRANSACTION_FAILURE: 500,
  UNRESOLVED_MANDATORY_POLICY: 503,
};

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly httpStatus: number;
  readonly messageEn: string;
  readonly messageMr: string;
  readonly fieldErrors?: Record<string, string>;

  constructor(options: {
    code: ApiErrorCode;
    messageEn: string;
    messageMr: string;
    httpStatus?: number;
    fieldErrors?: Record<string, string>;
    cause?: unknown;
  }) {
    super(options.messageEn, { cause: options.cause });
    this.name = "ApiError";
    this.code = options.code;
    this.httpStatus = options.httpStatus ?? STATUS_MAP[options.code];
    this.messageEn = options.messageEn;
    this.messageMr = options.messageMr;
    this.fieldErrors = options.fieldErrors;
  }

  toSafePayload(correlationId: string) {
    return {
      ok: false as const,
      error: {
        code: this.code,
        messageEn: this.messageEn,
        messageMr: this.messageMr,
        ...(this.fieldErrors ? { fieldErrors: this.fieldErrors } : {}),
        correlationId,
      },
    };
  }
}

export function toSafeApiError(err: unknown): ApiError {
  if (err instanceof ApiError) {
    return err;
  }
  return new ApiError({
    code: "TRANSACTION_FAILURE",
    httpStatus: 500,
    messageEn: "An internal processing error occurred. No database changes were committed.",
    messageMr: "अंतर्गत प्रक्रियेदरम्यान तांत्रिक अडचण आली. कोणताही बदल जतन झालेला नाही.",
  });
}
