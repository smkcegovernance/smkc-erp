import "server-only";
import { BackendError } from "@/lib/backend/errors";

export interface ValidatedServerEnvironment {
  nodeEnv: "development" | "test" | "production";
  isProduction: boolean;
  isHttpsRequired: boolean;
  sessionSecretConfigured: boolean;
  sessionMaxAgeSeconds: number;
  documentStoragePath: string;
  maxUploadSizeBytes: number;
  syntheticAuthAllowed: boolean;
}

export function validateServerSecurityEnvironment(
  env: Record<string, string | undefined> = process.env
): ValidatedServerEnvironment {
  const rawNodeEnv = env.NODE_ENV ?? "development";
  const nodeEnv: ValidatedServerEnvironment["nodeEnv"] =
    rawNodeEnv === "production"
      ? "production"
      : rawNodeEnv === "test"
        ? "test"
        : "development";

  const isProduction = nodeEnv === "production";
  const sessionSecret = (env.SESSION_SECRET ?? "").trim();
  const sessionSecretConfigured = sessionSecret.length >= 32;

  const maxAgeRaw = Number(env.ADMIN_SESSION_MAX_AGE_SECONDS ?? "28800");
  const sessionMaxAgeSeconds =
    Number.isFinite(maxAgeRaw) && maxAgeRaw > 0 ? maxAgeRaw : 28800;

  const maxUploadRaw = Number(env.MAX_UPLOAD_SIZE_BYTES ?? String(5 * 1024 * 1024));
  const maxUploadSizeBytes =
    Number.isFinite(maxUploadRaw) && maxUploadRaw > 0
      ? maxUploadRaw
      : 5 * 1024 * 1024;

  const documentStoragePath =
    (env.DOCUMENT_STORAGE_PATH ?? "./storage/private-documents").trim() ||
    "./storage/private-documents";

  if (documentStoragePath.includes("public")) {
    throw new BackendError({
      code: "UNRESOLVED_MANDATORY_POLICY",
      messageEn:
        "Document storage path must reside strictly outside the public web directory.",
      messageMr: "दस्तऐवज साठवणूक मार्ग public निर्देशिकेबाहेर असणे आवश्यक आहे.",
    });
  }

  // Synthetic authentication is NEVER permitted in production.
  const syntheticAuthAllowed =
    !isProduction && env.SMKC_DISABLE_FORM_PREVIEW !== "true";

  return {
    nodeEnv,
    isProduction,
    isHttpsRequired: isProduction,
    sessionSecretConfigured,
    sessionMaxAgeSeconds,
    documentStoragePath,
    maxUploadSizeBytes,
    syntheticAuthAllowed,
  };
}

export function assertProductionSecurityPrerequisites(
  env: Record<string, string | undefined> = process.env
): ValidatedServerEnvironment {
  const validated = validateServerSecurityEnvironment(env);
  if (validated.isProduction && !validated.sessionSecretConfigured) {
    throw new BackendError({
      code: "UNRESOLVED_MANDATORY_POLICY",
      httpStatus: 503,
      messageEn:
        "Production authentication and session issuance require a configured server SESSION_SECRET (minimum 32 characters) and approved identity infrastructure.",
      messageMr:
        "उत्पादन सुरक्षा प्रणालीसाठी आवश्यक सर्व्हर SESSION_SECRET व मंजूर प्रमाणीकरण यंत्रणा उपलब्ध नाही.",
    });
  }
  return validated;
}
