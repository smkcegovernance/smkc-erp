import type {
  ApplicationFormState,
  ApplicationPreviewSummary,
  EligibilityQuestionItem,
  FormSectionId,
  MockUploadedAttachment,
  SectionValidationResult,
  SyntheticDocumentFixture,
  ValidationErrorKey,
} from "@/types/application-form";
import type { CourseDetailViewModel } from "@/types/course";

export interface AgeCalculationResult {
  valid: boolean;
  isFuture: boolean;
  ageYears: number | null;
  errorKey?: ValidationErrorKey;
}

/**
 * Parses `YYYY-MM-DD` strictly (rejecting invalid calendar dates like Feb 30 or month 13),
 * flags future dates of birth, and computes exact completed years of age without
 * imposing any unapproved departmental minimum or maximum age cutoff.
 */
export function calculateAgeFromIsoDate(
  dateOfBirthIso: string,
  referenceDate: Date = new Date()
): AgeCalculationResult {
  const trimmed = dateOfBirthIso.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return {
      valid: false,
      isFuture: false,
      ageYears: null,
      errorKey: "invalid_date_format",
    };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > 31) {
    return {
      valid: false,
      isFuture: false,
      ageYears: null,
      errorKey: "invalid_date_format",
    };
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return {
      valid: false,
      isFuture: false,
      ageYears: null,
      errorKey: "invalid_date_format",
    };
  }

  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;
  const refDay = referenceDate.getDate();

  if (
    year > refYear ||
    (year === refYear && month > refMonth) ||
    (year === refYear && month === refMonth && day > refDay)
  ) {
    return {
      valid: false,
      isFuture: true,
      ageYears: null,
      errorKey: "future_date",
    };
  }

  let age = refYear - year;
  if (refMonth < month || (refMonth === month && refDay < day)) {
    age -= 1;
  }

  return {
    valid: true,
    isFuture: false,
    ageYears: age,
  };
}

export function isValidMobileFormat(mobile: string): boolean {
  return /^[6-9]\d{9}$/.test(mobile.trim());
}

export function isValidEmailSyntax(email: string): boolean {
  const trimmed = email.trim();
  if (trimmed.length === 0) {
    return true;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function isValidPinCodeFormat(pinCode: string): boolean {
  return /^\d{6}$/.test(pinCode.trim());
}

export function formatMockFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function validateSyntheticAttachment(
  fixture: SyntheticDocumentFixture,
  allowedMimeTypes: readonly string[] = [
    "application/pdf",
    "image/jpeg",
    "image/png",
  ],
  maxBytes: number = 5 * 1024 * 1024
): ValidationErrorKey | null {
  if (!allowedMimeTypes.includes(fixture.mimeType)) {
    return "invalid_mock_file_type";
  }
  if (fixture.sizeBytes <= 0 || fixture.sizeBytes > maxBytes) {
    return "invalid_mock_file_size";
  }
  return null;
}

export function createMockAttachmentRecord(
  documentId: string,
  fixture: SyntheticDocumentFixture
): MockUploadedAttachment {
  return {
    documentId,
    fileName: fixture.fileName,
    sizeBytes: fixture.sizeBytes,
    fileSizeLabel: formatMockFileSize(fixture.sizeBytes),
    mimeType: fixture.mimeType,
    attachedAtLabel: "Mock Fixture Attached",
  };
}

export function validatePersonalSection(
  state: ApplicationFormState,
  referenceDate: Date = new Date()
): SectionValidationResult {
  const errors: Record<string, ValidationErrorKey> = {};
  const { personal } = state;

  if (personal.fullName.trim().length < 2) {
    errors.fullName = "required";
  }

  if (personal.gender !== "female") {
    errors.gender = "invalid_option";
  }

  if (personal.dateOfBirth.trim().length === 0) {
    errors.dateOfBirth = "required";
  } else {
    const ageCheck = calculateAgeFromIsoDate(personal.dateOfBirth, referenceDate);
    if (!ageCheck.valid && ageCheck.errorKey) {
      errors.dateOfBirth = ageCheck.errorKey;
    }
  }

  if (personal.mobileNumber.trim().length === 0) {
    errors.mobileNumber = "required";
  } else if (!isValidMobileFormat(personal.mobileNumber)) {
    errors.mobileNumber = "invalid_mobile";
  }

  if (!isValidEmailSyntax(personal.email)) {
    errors.email = "invalid_email";
  }

  if (personal.highestEducation.trim().length === 0) {
    errors.highestEducation = "required";
  }

  return {
    valid: Object.keys(errors).length === 0,
    fieldErrors: errors,
  };
}

export function validateResidentialSection(
  state: ApplicationFormState,
  allowedCities: readonly string[] = ["sangli", "miraj", "kupwad"],
  allowedProofTypes: readonly string[] = [
    "ration_card",
    "electricity_bill",
    "house_tax_receipt",
    "residence_certificate",
  ]
): SectionValidationResult {
  const errors: Record<string, ValidationErrorKey> = {};
  const { residential } = state;

  if (!allowedCities.includes(residential.city)) {
    errors.city = "required";
  }

  if (residential.addressLine.trim().length === 0) {
    errors.addressLine = "required";
  } else if (residential.addressLine.trim().length < 5) {
    errors.addressLine = "min_address_length";
  }

  if (residential.pinCode.trim().length === 0) {
    errors.pinCode = "required";
  } else if (!isValidPinCodeFormat(residential.pinCode)) {
    errors.pinCode = "invalid_pin";
  }

  if (!allowedProofTypes.includes(residential.residenceProofType)) {
    errors.residenceProofType = "required";
  }

  return {
    valid: Object.keys(errors).length === 0,
    fieldErrors: errors,
  };
}

/**
 * Checks demonstration completeness for eligibility prompts ONLY.
 * Never rejects an applicant based on their answers or educational level.
 */
export function validateEligibilitySection(
  state: ApplicationFormState,
  questions: readonly EligibilityQuestionItem[]
): SectionValidationResult {
  const errors: Record<string, ValidationErrorKey> = {};

  for (const question of questions) {
    const entry = state.eligibilityResponses[question.criterionId];
    if (!entry || entry.answer.trim().length === 0) {
      errors[question.criterionId] = "eligibility_incomplete";
      continue;
    }

    if (
      question.responseType === "education_level" &&
      entry.answer === "yes" &&
      (!entry.selectedEducation || entry.selectedEducation.trim().length === 0)
    ) {
      errors[`${question.criterionId}-edu`] = "required";
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    fieldErrors: errors,
  };
}

/**
 * Validates mock attachment metadata formatting & provisional declaration state
 * without requiring conditional or pending-confirmation documents.
 */
export function validateDocumentAndDeclarationSection(
  state: ApplicationFormState,
  allowedMimeTypes: readonly string[] = [
    "application/pdf",
    "image/jpeg",
    "image/png",
  ],
  maxBytes: number = 5 * 1024 * 1024
): SectionValidationResult {
  const errors: Record<string, ValidationErrorKey> = {};

  for (const [docId, attachment] of Object.entries(state.mockAttachments)) {
    if (!attachment) continue;
    const err = validateSyntheticAttachment(
      {
        fileName: attachment.fileName,
        sizeBytes: attachment.sizeBytes,
        mimeType: attachment.mimeType,
      },
      allowedMimeTypes,
      maxBytes
    );
    if (err) {
      errors[`doc-${docId}`] = err;
    }
  }

  if (!state.declarationAccepted) {
    errors.declarationAccepted = "declaration_required";
  }

  return {
    valid: Object.keys(errors).length === 0,
    fieldErrors: errors,
  };
}

export function validateStep(
  sectionId: FormSectionId,
  state: ApplicationFormState,
  questions: readonly EligibilityQuestionItem[]
): SectionValidationResult {
  switch (sectionId) {
    case "course_info":
    case "preview":
      return { valid: true, fieldErrors: {} };
    case "personal_info":
      return validatePersonalSection(state);
    case "residential_info":
      return validateResidentialSection(state);
    case "course_eligibility":
      return validateEligibilitySection(state, questions);
    case "document_requirements":
      return validateDocumentAndDeclarationSection(state);
  }
}

export function buildApplicationPreviewSummary(
  course: CourseDetailViewModel,
  questions: readonly EligibilityQuestionItem[],
  state: ApplicationFormState,
  educationLabels: ReadonlyMap<string, { mr: string; en: string }>,
  referenceDate: Date = new Date()
): ApplicationPreviewSummary {
  const ageResult = calculateAgeFromIsoDate(
    state.personal.dateOfBirth,
    referenceDate
  );

  const eligibilityRows = questions.map((question) => {
    const response = state.eligibilityResponses[question.criterionId];
    let answerDisplayMr = "उत्तर नोंदवलेले नाही";
    let answerDisplayEn = "Not answered";

    if (response?.answer) {
      if (response.answer === "yes") {
        answerDisplayMr = "होय";
        answerDisplayEn = "Yes";
      } else if (response.answer === "no") {
        answerDisplayMr = "नाही";
        answerDisplayEn = "No";
      } else if (response.answer === "acknowledged") {
        answerDisplayMr = "माहिती वाचली व मान्य केली";
        answerDisplayEn = "Read & Acknowledged";
      } else {
        answerDisplayMr = response.answer;
        answerDisplayEn = response.answer;
      }

      if (
        question.responseType === "education_level" &&
        response.selectedEducation
      ) {
        const edu = educationLabels.get(response.selectedEducation);
        if (edu) {
          answerDisplayMr = `${answerDisplayMr} (${edu.mr})`;
          answerDisplayEn = `${answerDisplayEn} (${edu.en})`;
        }
      }
    }

    return {
      order: question.order,
      criterionId: question.criterionId,
      promptMr: question.promptMr,
      promptEn: question.promptEn,
      sourceTextMr: question.textMr,
      classification: question.requirementClassification,
      answerDisplayMr,
      answerDisplayEn,
    };
  });

  const documentRows = course.documentRequirements.map((doc) => ({
    id: doc.id,
    titleMr: doc.titleMr,
    titleEn: doc.titleEn,
    status: doc.status,
    attachment: state.mockAttachments[doc.id],
  }));

  return {
    courseName: course.courseName,
    courseCode: course.courseCode,
    durationMr: course.durationMr,
    durationEn: course.durationEn,
    seatCapacity: course.seatCapacity,
    personal: state.personal,
    calculatedAgeYears: ageResult.valid ? ageResult.ageYears : null,
    residential: state.residential,
    eligibilityRows,
    documentRows,
    declarationAccepted: state.declarationAccepted,
  };
}
