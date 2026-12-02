import "server-only";
import {
  EDUCATION_LEVEL_OPTIONS,
  GENDER_OPTIONS_WCD,
  RESIDENCE_PROOF_OPTIONS,
  SMKC_CITY_OPTIONS,
} from "@/config/application-form.config";
import { DOCUMENT_UPLOAD_POLICY_CONFIG } from "@/config/backend-policy.config";
import { BackendError } from "@/lib/backend/errors";
import type { SubmitApplicationInput } from "@/types/backend";
import type { CourseDetailViewModel } from "@/types/course";
import {
  calculateAgeFromIsoDate,
  isValidEmailSyntax,
  isValidMobileFormat,
  isValidPinCodeFormat,
} from "@/validations/application-form";

const ALLOWED_TOP_LEVEL_KEYS = new Set([
  "idempotencyKey",
  "programmeCode",
  "courseSlug",
  "applicant",
  "eligibilityResponses",
  "documents",
  "declarationAccepted",
]);

const ALLOWED_APPLICANT_KEYS = new Set([
  "fullName",
  "gender",
  "dateOfBirthIso",
  "mobile",
  "email",
  "highestEducation",
  "addressLine",
  "claimedCity",
  "pinCode",
  "residenceProofType",
]);

const ALLOWED_ELIGIBILITY_KEYS = new Set([
  "criterionId",
  "answer",
  "selectedEducationValue",
]);

const ALLOWED_DOCUMENT_KEYS = new Set([
  "documentRequirementId",
  "originalFileName",
  "contentType",
  "fileSizeBytes",
  "isApplicable",
]);

const VALID_EDUCATION_VALUES = new Set(EDUCATION_LEVEL_OPTIONS.map((o) => o.value));
const VALID_CITY_VALUES = new Set(SMKC_CITY_OPTIONS.map((o) => o.value));
const VALID_GENDER_VALUES = new Set(GENDER_OPTIONS_WCD.map((o) => o.value));
const VALID_RESIDENCE_PROOF_VALUES = new Set(
  RESIDENCE_PROOF_OPTIONS.map((o) => o.value)
);

function findUnexpectedKeys(
  obj: Record<string, unknown>,
  allowed: Set<string>,
  prefix: string
): string[] {
  const unexpected: string[] = [];
  for (const key of Object.keys(obj)) {
    if (!allowed.has(key)) {
      unexpected.push(prefix ? `${prefix}.${key}` : key);
    }
  }
  return unexpected;
}

export interface ValidatedApplicationData {
  normalizedInput: SubmitApplicationInput;
  calculatedAge: number;
}

/**
 * Authoritative server-side technical validation of application submission payloads.
 *
 * - Rejects unknown/client-spoofed properties (`status`, `capacity`, `decision`, `actor`, etc.).
 * - Validates syntax, calendar DOB, non-future DOB, mobile, email, PIN, option values,
 *   course criterion IDs, and document metadata structure.
 * - Preserves `आवश्यक` vs `अपेक्षित` and never enforces unapproved age cutoffs or
 *   auto-rejections for expected criteria.
 */
export function validateServerApplicationPayload(
  rawPayload: unknown,
  course: CourseDetailViewModel,
  referenceDate: Date = new Date()
): ValidatedApplicationData {
  if (!rawPayload || typeof rawPayload !== "object" || Array.isArray(rawPayload)) {
    throw new BackendError({
      code: "INVALID_REQUEST",
      messageEn: "Application request payload must be a valid JSON object.",
      messageMr: "अर्ज विनंतीचा तपशील वैध JSON स्वरूपात असणे आवश्यक आहे.",
    });
  }

  const record = rawPayload as Record<string, unknown>;
  const unexpectedTop = findUnexpectedKeys(record, ALLOWED_TOP_LEVEL_KEYS, "");
  if (unexpectedTop.length > 0) {
    throw new BackendError({
      code: "INVALID_REQUEST",
      messageEn: `Unexpected request properties are not permitted: ${unexpectedTop.join(", ")}`,
      messageMr: `विनंतीमध्ये अनपेक्षित घटक आढळले: ${unexpectedTop.join(", ")}`,
    });
  }

  const fieldErrors: Record<string, string> = {};

  const idempotencyKey =
    typeof record.idempotencyKey === "string" ? record.idempotencyKey.trim() : "";
  if (idempotencyKey.length < 8 || idempotencyKey.length > 128) {
    fieldErrors.idempotencyKey = "invalid_idempotency_key";
  }

  const programmeCode =
    typeof record.programmeCode === "string" ? record.programmeCode.trim() : "";
  const courseSlug =
    typeof record.courseSlug === "string" ? record.courseSlug.trim() : "";

  if (!programmeCode) fieldErrors.programmeCode = "required";
  if (!courseSlug) fieldErrors.courseSlug = "required";

  if (!record.applicant || typeof record.applicant !== "object" || Array.isArray(record.applicant)) {
    throw new BackendError({
      code: "INVALID_REQUEST",
      messageEn: "Applicant object is required.",
      messageMr: "अर्जदाराचा तपशील आवश्यक आहे.",
    });
  }

  const appObj = record.applicant as Record<string, unknown>;
  const unexpectedApplicant = findUnexpectedKeys(
    appObj,
    ALLOWED_APPLICANT_KEYS,
    "applicant"
  );
  if (unexpectedApplicant.length > 0) {
    throw new BackendError({
      code: "INVALID_REQUEST",
      messageEn: `Unexpected applicant properties are not permitted: ${unexpectedApplicant.join(", ")}`,
      messageMr: `अर्जदार तपशीलात अनपेक्षित घटक आढळले: ${unexpectedApplicant.join(", ")}`,
    });
  }

  const fullName = typeof appObj.fullName === "string" ? appObj.fullName.trim() : "";
  const gender = typeof appObj.gender === "string" ? appObj.gender.trim() : "";
  const dateOfBirthIso =
    typeof appObj.dateOfBirthIso === "string" ? appObj.dateOfBirthIso.trim() : "";
  const mobile = typeof appObj.mobile === "string" ? appObj.mobile.trim() : "";
  const email = typeof appObj.email === "string" ? appObj.email.trim() : "";
  const highestEducation =
    typeof appObj.highestEducation === "string" ? appObj.highestEducation.trim() : "";
  const addressLine =
    typeof appObj.addressLine === "string" ? appObj.addressLine.trim() : "";
  const claimedCity =
    typeof appObj.claimedCity === "string" ? appObj.claimedCity.trim() : "";
  const pinCode = typeof appObj.pinCode === "string" ? appObj.pinCode.trim() : "";
  const residenceProofType =
    typeof appObj.residenceProofType === "string"
      ? appObj.residenceProofType.trim()
      : "";

  if (fullName.length < 2) fieldErrors["applicant.fullName"] = "required";
  if (!VALID_GENDER_VALUES.has(gender)) fieldErrors["applicant.gender"] = "invalid_option";

  const ageCheck = calculateAgeFromIsoDate(dateOfBirthIso, referenceDate);
  if (!ageCheck.valid || ageCheck.ageYears === null) {
    fieldErrors["applicant.dateOfBirthIso"] = ageCheck.errorKey ?? "invalid_date_format";
  }

  if (!isValidMobileFormat(mobile)) fieldErrors["applicant.mobile"] = "invalid_mobile";
  if (!isValidEmailSyntax(email)) fieldErrors["applicant.email"] = "invalid_email";
  if (!VALID_EDUCATION_VALUES.has(highestEducation)) {
    fieldErrors["applicant.highestEducation"] = "invalid_option";
  }
  if (addressLine.length < 5) fieldErrors["applicant.addressLine"] = "required";
  if (!VALID_CITY_VALUES.has(claimedCity)) {
    fieldErrors["applicant.claimedCity"] = "invalid_option";
  }
  if (!isValidPinCodeFormat(pinCode)) fieldErrors["applicant.pinCode"] = "invalid_pin";
  if (!VALID_RESIDENCE_PROOF_VALUES.has(residenceProofType)) {
    fieldErrors["applicant.residenceProofType"] = "invalid_option";
  }

  // Eligibility responses validation against course criteria (notes excluded)
  if (!Array.isArray(record.eligibilityResponses)) {
    throw new BackendError({
      code: "INVALID_REQUEST",
      messageEn: "eligibilityResponses must be an array.",
      messageMr: "पात्रता उत्तरे यादी स्वरूपात असणे आवश्यक आहे.",
    });
  }

  const questionCriteria = course.allCriteria
    .filter((c) => c.entryType !== "note")
    .map((c) => ({
      ...c,
      criterionId: `${course.courseCode}-crit-${c.order}`,
    }));
  const validCriterionById = new Map(
    questionCriteria.map((c) => [c.criterionId, c])
  );
  const seenCriterionIds = new Set<string>();
  const normalizedResponses: SubmitApplicationInput["eligibilityResponses"][number][] = [];

  for (let i = 0; i < record.eligibilityResponses.length; i += 1) {
    const item = record.eligibilityResponses[i];
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      fieldErrors[`eligibilityResponses.${i}`] = "invalid_item";
      continue;
    }
    const itemObj = item as Record<string, unknown>;
    const unexpectedItem = findUnexpectedKeys(
      itemObj,
      ALLOWED_ELIGIBILITY_KEYS,
      `eligibilityResponses.${i}`
    );
    if (unexpectedItem.length > 0) {
      throw new BackendError({
        code: "INVALID_REQUEST",
        messageEn: `Unexpected properties in eligibilityResponses: ${unexpectedItem.join(", ")}`,
        messageMr: `पात्रता उत्तरांमध्ये अनपेक्षित घटक आढळले.`,
      });
    }

    const criterionId =
      typeof itemObj.criterionId === "string" ? itemObj.criterionId.trim() : "";
    const answer = typeof itemObj.answer === "string" ? itemObj.answer.trim() : "";
    const criterion = validCriterionById.get(criterionId);

    if (!criterion) {
      fieldErrors[`eligibilityResponses.${i}.criterionId`] = "unknown_criterion";
      continue;
    }
    if (seenCriterionIds.has(criterionId)) {
      fieldErrors[`eligibilityResponses.${i}.criterionId`] = "duplicate_criterion";
      continue;
    }
    seenCriterionIds.add(criterionId);

    if (!["yes", "no", "acknowledged", "not_applicable"].includes(answer)) {
      fieldErrors[`eligibilityResponses.${i}.answer`] = "invalid_answer";
      continue;
    }

    const selectedEducationValue =
      typeof itemObj.selectedEducationValue === "string"
        ? itemObj.selectedEducationValue.trim()
        : undefined;
    if (
      selectedEducationValue &&
      !VALID_EDUCATION_VALUES.has(selectedEducationValue)
    ) {
      fieldErrors[`eligibilityResponses.${i}.selectedEducationValue`] = "invalid_option";
    }

    normalizedResponses.push({
      criterionId,
      answer: answer as "yes" | "no" | "acknowledged" | "not_applicable",
      ...(selectedEducationValue ? { selectedEducationValue } : {}),
    });
  }

  for (const criterion of questionCriteria) {
    if (!seenCriterionIds.has(criterion.criterionId)) {
      fieldErrors[`eligibility.${criterion.criterionId}`] = "missing_criterion_response";
    }
  }

  // Document metadata validation against course document requirements
  if (!Array.isArray(record.documents)) {
    throw new BackendError({
      code: "INVALID_REQUEST",
      messageEn: "documents must be an array.",
      messageMr: "कागदपत्रांचा तपशील यादी स्वरूपात असणे आवश्यक आहे.",
    });
  }

  const docRequirementById = new Map(course.documentRequirements.map((d) => [d.id, d]));
  const seenDocIds = new Set<string>();
  const normalizedDocs: SubmitApplicationInput["documents"][number][] = [];
  const allowedContentTypes = new Set<string>(
    DOCUMENT_UPLOAD_POLICY_CONFIG.allowedContentTypes
  );

  for (let i = 0; i < record.documents.length; i += 1) {
    const item = record.documents[i];
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      fieldErrors[`documents.${i}`] = "invalid_item";
      continue;
    }
    const itemObj = item as Record<string, unknown>;
    const unexpectedDoc = findUnexpectedKeys(
      itemObj,
      ALLOWED_DOCUMENT_KEYS,
      `documents.${i}`
    );
    if (unexpectedDoc.length > 0) {
      throw new BackendError({
        code: "INVALID_REQUEST",
        messageEn: `Unexpected document properties are not permitted: ${unexpectedDoc.join(", ")}`,
        messageMr: `कागदपत्र तपशीलात अनपेक्षित घटक आढळले.`,
      });
    }

    const documentRequirementId =
      typeof itemObj.documentRequirementId === "string"
        ? itemObj.documentRequirementId.trim()
        : "";
    const req = docRequirementById.get(documentRequirementId);
    if (!req) {
      fieldErrors[`documents.${i}.documentRequirementId`] = "unknown_document_requirement";
      continue;
    }
    if (seenDocIds.has(documentRequirementId)) {
      fieldErrors[`documents.${i}.documentRequirementId`] = "duplicate_document_requirement";
      continue;
    }
    seenDocIds.add(documentRequirementId);

    const isApplicable =
      typeof itemObj.isApplicable === "boolean"
        ? itemObj.isApplicable
        : req.status !== "conditional";

    const originalFileName =
      typeof itemObj.originalFileName === "string"
        ? itemObj.originalFileName.trim()
        : "";
    const contentType =
      typeof itemObj.contentType === "string" ? itemObj.contentType.trim() : "";
    const fileSizeBytes =
      typeof itemObj.fileSizeBytes === "number" ? itemObj.fileSizeBytes : -1;

    if (isApplicable) {
      if (originalFileName.length < 3 || originalFileName.includes("..")) {
        fieldErrors[`documents.${documentRequirementId}.originalFileName`] =
          "invalid_filename";
      }
      if (!allowedContentTypes.has(contentType)) {
        fieldErrors[`documents.${documentRequirementId}.contentType`] =
          "unsupported_file_type";
      }
      if (
        !Number.isFinite(fileSizeBytes) ||
        fileSizeBytes < DOCUMENT_UPLOAD_POLICY_CONFIG.minFileSizeBytes ||
        fileSizeBytes > DOCUMENT_UPLOAD_POLICY_CONFIG.maxFileSizeBytes
      ) {
        fieldErrors[`documents.${documentRequirementId}.fileSizeBytes`] =
          "invalid_file_size";
      }
    }

    normalizedDocs.push({
      documentRequirementId,
      originalFileName: isApplicable ? originalFileName : "not-applicable",
      contentType: isApplicable ? contentType : "application/pdf",
      fileSizeBytes: isApplicable ? fileSizeBytes : 0,
      isApplicable,
    });
  }

  for (const req of course.documentRequirements) {
    if (req.status === "proposed_mandatory" && !seenDocIds.has(req.id)) {
      fieldErrors[`documents.${req.id}`] = "missing_proposed_mandatory_document";
    }
  }

  if (record.declarationAccepted !== true) {
    fieldErrors.declarationAccepted = "declaration_required";
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new BackendError({
      code: "VALIDATION_FAILED",
      messageEn: "One or more submitted fields failed server-side validation.",
      messageMr: "सबमिट केलेल्या काही तांत्रिक माहितीची सर्व्हर पडताळणी पूर्ण झाली नाही.",
      fieldErrors,
    });
  }

  return {
    calculatedAge: ageCheck.ageYears!,
    normalizedInput: {
      idempotencyKey,
      programmeCode,
      courseSlug,
      applicant: {
        fullName,
        gender,
        dateOfBirthIso,
        mobile,
        email,
        highestEducation,
        addressLine,
        claimedCity,
        pinCode,
        residenceProofType,
      },
      eligibilityResponses: normalizedResponses,
      documents: normalizedDocs,
      declarationAccepted: true,
    },
  };
}
