export type PortalApiErrorCode =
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
  | "UNRESOLVED_MANDATORY_POLICY"
  | "API_TIMEOUT"
  | "API_UNAVAILABLE"
  | "MALFORMED_API_RESPONSE";

const BILINGUAL_ERROR_MAP: Record<
  string,
  { messageEn: string; messageMr: string; httpStatus: number }
> = {
  VALIDATION_FAILED: {
    messageEn: "Some submitted fields failed server validation.",
    messageMr: "सबमिट केलेल्या काही माहितीची सर्व्हर पडताळणी पूर्ण झाली नाही.",
    httpStatus: 422,
  },
  REGISTRATION_UNAVAILABLE: {
    messageEn: "Registration is not currently open for this programme/course.",
    messageMr: "या कार्यक्रम किंवा अभ्यासक्रमाची नोंदणी सध्या सुरू नाही.",
    httpStatus: 403,
  },
  CAPACITY_EXHAUSTED: {
    messageEn: "Application limit has been reached and registration is permanently closed.",
    messageMr: "अर्ज मर्यादा पूर्ण झाल्याने नोंदणी कायमची बंद करण्यात आली आहे.",
    httpStatus: 409,
  },
  UNAUTHORIZED_OPERATION: {
    messageEn: "Authentication is required or your session has expired.",
    messageMr: "प्रमाणीकरण आवश्यक आहे किंवा तुमच्या सत्राची मुदत संपली आहे.",
    httpStatus: 401,
  },
  FORBIDDEN_OPERATION: {
    messageEn: "You do not have permission to perform this action.",
    messageMr: "ही कार्यवाही करण्याची परवानगी तुमच्याकडे नाही.",
    httpStatus: 403,
  },
  INVALID_APPLICATION_REFERENCE: {
    messageEn: "Application reference was not found.",
    messageMr: "विनंती केलेला अर्ज क्रमांक आढळला नाही.",
    httpStatus: 404,
  },
  INVALID_STATUS_TRANSITION: {
    messageEn: "This status change is not allowed for the current application state.",
    messageMr: "अर्जाच्या सध्याच्या स्थितीनुसार हा बदल अनुज्ञेय नाही.",
    httpStatus: 409,
  },
  MISSING_REJECTION_REASON: {
    messageEn: "A non-empty rejection reason is mandatory.",
    messageMr: "अर्ज नामंजूर करताना कारण नोंदवणे बंधनकारक आहे.",
    httpStatus: 422,
  },
  DUPLICATE_IDEMPOTENCY_CONFLICT: {
    messageEn: "Duplicate request identifier used with conflicting details.",
    messageMr: "हाच विनंती ओळख क्रमांक वेगळ्या तपशीलासह वापरला गेला आहे.",
    httpStatus: 409,
  },
  RATE_LIMIT_EXCEEDED: {
    messageEn: "Too many attempts. Please wait a moment and try again.",
    messageMr: "खूप जास्त प्रयत्न झाले आहेत. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.",
    httpStatus: 429,
  },
  API_TIMEOUT: {
    messageEn: "The backend API server took too long to respond. Please retry.",
    messageMr: "बॅकएंड API सर्व्हरकडून प्रतिसाद येण्यास विलंब झाला. कृपया पुन्हा प्रयत्न करा.",
    httpStatus: 504,
  },
  API_UNAVAILABLE: {
    messageEn: "The SMKC e-Participation API service is temporarily unavailable.",
    messageMr: "SMKC e-Participation API सेवा तात्पुरती उपलब्ध नाही.",
    httpStatus: 503,
  },
  MALFORMED_API_RESPONSE: {
    messageEn: "Received an invalid response from the backend API service.",
    messageMr: "बॅकएंड API सेवेकडून अवैध प्रतिसाद प्राप्त झाला.",
    httpStatus: 502,
  },
};

export class PortalApiError extends Error {
  readonly code: string;
  readonly httpStatus: number;
  readonly messageEn: string;
  readonly messageMr: string;
  readonly correlationId: string | null;
  readonly fieldErrors?: Record<string, string>;

  constructor(options: {
    code: string;
    httpStatus?: number;
    messageEn?: string;
    messageMr?: string;
    correlationId?: string | null;
    fieldErrors?: Record<string, string>;
  }) {
    const mapped = BILINGUAL_ERROR_MAP[options.code] ?? BILINGUAL_ERROR_MAP.API_UNAVAILABLE!;
    super(options.messageEn ?? mapped.messageEn);
    this.name = "PortalApiError";
    this.code = options.code;
    this.httpStatus = options.httpStatus ?? mapped.httpStatus;
    this.messageEn = options.messageEn ?? mapped.messageEn;
    this.messageMr = options.messageMr ?? mapped.messageMr;
    this.correlationId = options.correlationId ?? null;
    this.fieldErrors = options.fieldErrors;
  }
}
