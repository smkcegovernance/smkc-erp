import type {
  ApplicationFormState,
  ConfiguredFormField,
  CourseApplicationFormDefinition,
  DeclarationConfiguration,
  EligibilityQuestionItem,
  EligibilityResponseType,
  FormFieldOption,
  SyntheticDocumentFixture,
} from "@/types/application-form";
import type {
  CourseCriterionDetail,
  CourseDetailViewModel,
} from "@/types/course";

export const EDUCATION_LEVEL_OPTIONS: readonly FormFieldOption[] = [
  {
    value: "below_7th",
    labelMr: "७ वी पेक्षा कमी / इतर",
    labelEn: "Below 7th Standard / Other",
  },
  {
    value: "7th_pass",
    labelMr: "७ वी उत्तीर्ण",
    labelEn: "7th Standard Pass",
  },
  {
    value: "8th_pass",
    labelMr: "८ वी उत्तीर्ण",
    labelEn: "8th Standard Pass",
  },
  {
    value: "10th_ssc",
    labelMr: "१० वी (एस.एस.सी.) उत्तीर्ण",
    labelEn: "10th Standard (SSC) Pass",
  },
  {
    value: "12th_hsc",
    labelMr: "१२ वी (एच.एस.सी.) उत्तीर्ण",
    labelEn: "12th Standard (HSC) Pass",
  },
  {
    value: "graduate_or_above",
    labelMr: "पदवीधर / उच्च शिक्षण",
    labelEn: "Graduate / Higher Qualification",
  },
] as const;

export const SMKC_CITY_OPTIONS: readonly FormFieldOption[] = [
  { value: "sangli", labelMr: "सांगली", labelEn: "Sangli" },
  { value: "miraj", labelMr: "मिरज", labelEn: "Miraj" },
  { value: "kupwad", labelMr: "कुपवाड", labelEn: "Kupwad" },
] as const;

export const GENDER_OPTIONS_WCD: readonly FormFieldOption[] = [
  { value: "female", labelMr: "महिला", labelEn: "Woman / Female" },
] as const;

export const RESIDENCE_PROOF_OPTIONS: readonly FormFieldOption[] = [
  { value: "ration_card", labelMr: "रेशन कार्ड", labelEn: "Ration Card" },
  { value: "electricity_bill", labelMr: "वीज बिल", labelEn: "Electricity Bill" },
  {
    value: "house_tax_receipt",
    labelMr: "घरपट्टी पावती",
    labelEn: "House Tax Receipt",
  },
  {
    value: "residence_certificate",
    labelMr: "रहिवासी दाखला",
    labelEn: "Residence Certificate",
  },
] as const;

export const COMMON_PERSONAL_FIELDS: readonly ConfiguredFormField[] = [
  {
    id: "field-full-name",
    key: "fullName",
    programmeScope: "common",
    section: "personal_info",
    order: 1,
    labelMr: "अर्जदाराचे पूर्ण नाव",
    labelEn: "Applicant Full Name",
    placeholderMr: "उदा. कु. नमुना अर्जदार",
    placeholderEn: "e.g., Kum. Sample Applicant",
    helpTextMr: "केवळ प्रात्यक्षिक चाचणीसाठी काल्पनिक नाव भरा; खरी वैयक्तिक माहिती भरू नका.",
    helpTextEn: "Enter synthetic demonstration text only; do not enter real citizen personal details.",
    inputType: "text",
    requiredForDemo: true,
    approvalStatus: "technical_validation",
  },
  {
    id: "field-gender",
    key: "gender",
    programmeScope: "SMKC-WCD-SKILL-2026",
    section: "personal_info",
    order: 2,
    labelMr: "लिंग (कार्यक्रम नियम)",
    labelEn: "Gender (Programme Scope)",
    helpTextMr:
      "महिला कौशल्य प्रशिक्षण कार्यक्रम हा केवळ महिला अर्जदारांसाठी आहे; भविष्यातील इतर मनपा कार्यक्रमांसाठी हा पर्याय कॉन्फिगरेबल राहील.",
    helpTextEn:
      "Programme-specific rule: this initial Women's Skill Training Programme targets women applicants (configurable for future civic programmes).",
    inputType: "select",
    requiredForDemo: true,
    options: GENDER_OPTIONS_WCD,
    approvalStatus: "confirmed_business_rule",
  },
  {
    id: "field-dob",
    key: "dateOfBirth",
    programmeScope: "common",
    section: "personal_info",
    order: 3,
    labelMr: "जन्मतारीख",
    labelEn: "Date of Birth",
    helpTextMr:
      "वयाची मोजणी आपोआप दर्शवली जाईल. अभ्यासक्रमनिहाय वयोमर्यादा निर्णय अद्याप प्रलंबित आहे.",
    helpTextEn:
      "Age is calculated automatically. Course age limits (including Driving) remain pending departmental confirmation.",
    inputType: "date",
    requiredForDemo: true,
    approvalStatus: "technical_validation",
  },
  {
    id: "field-calculated-age",
    key: "calculatedAge",
    programmeScope: "common",
    section: "personal_info",
    order: 4,
    labelMr: "गणना केलेले वय (वर्षे)",
    labelEn: "Calculated Age (Years)",
    helpTextMr: "जन्मतारखेवरून आपोआप मोजलेले वय (कोणतीही अस्वीकृत वयोमर्यादा लागू केलेली नाही).",
    helpTextEn: "Automatically derived from Date of Birth (no unapproved age cut-off is enforced).",
    inputType: "readonly",
    requiredForDemo: false,
    readonly: true,
    approvalStatus: "pending_departmental_decision",
  },
  {
    id: "field-mobile",
    key: "mobileNumber",
    programmeScope: "common",
    section: "personal_info",
    order: 5,
    labelMr: "मोबाईल क्रमांक (१० अंकी नमुना)",
    labelEn: "Mobile Number (10-digit demo format)",
    placeholderMr: "उदा. 9000000000",
    placeholderEn: "e.g., 9000000000",
    helpTextMr: "तांत्रिक स्वरूप तपासणीसाठी काल्पनिक १० अंकी क्रमांक; OTP पडताळणी निर्णय प्रलंबित.",
    helpTextEn: "Technical format check only using synthetic digits; OTP verification remains pending.",
    inputType: "tel",
    requiredForDemo: true,
    approvalStatus: "technical_validation",
  },
  {
    id: "field-email",
    key: "email",
    programmeScope: "common",
    section: "personal_info",
    order: 6,
    labelMr: "ई-मेल पत्ता (ऐच्छिक)",
    labelEn: "Email Address (Optional)",
    placeholderMr: "demo@example.invalid",
    placeholderEn: "demo@example.invalid",
    helpTextMr: "ऐच्छिक नमुना संपर्क ई-मेल; सूचना पाठवण्याची पद्धत अद्याप प्रलंबित आहे.",
    helpTextEn: "Optional demonstration contact email; notification rules remain pending confirmation.",
    inputType: "email",
    requiredForDemo: false,
    approvalStatus: "technical_validation",
  },
  {
    id: "field-highest-education",
    key: "highestEducation",
    programmeScope: "common",
    section: "personal_info",
    order: 7,
    labelMr: "सर्वोच्च शैक्षणिक पात्रता",
    labelEn: "Highest Educational Qualification",
    helpTextMr: "उच्च शैक्षणिक पात्रतेचा पर्यायी स्वीकार विभागीय निर्णयाच्या अधीन आहे.",
    helpTextEn: "Acceptance of higher qualifications instead of specified certificate remains pending confirmation.",
    inputType: "select",
    requiredForDemo: true,
    options: EDUCATION_LEVEL_OPTIONS,
    approvalStatus: "pending_departmental_decision",
  },
] as const;

export const COMMON_RESIDENTIAL_FIELDS: readonly ConfiguredFormField[] = [
  {
    id: "field-city",
    key: "city",
    programmeScope: "SMKC-WCD-SKILL-2026",
    section: "residential_info",
    order: 1,
    labelMr: "शहर (मनपा कार्यक्षेत्र)",
    labelEn: "City (SMKC Municipal Area)",
    helpTextMr:
      "टीप: केवळ शहर निवडणे म्हणजे रहिवासी पुराव्याची अधिकृत पडताळणी पूर्ण झाली असा अर्थ नाही.",
    helpTextEn:
      "Note: Selecting a city records claimed location only and is NOT treated as verified residence proof.",
    inputType: "select",
    requiredForDemo: true,
    options: SMKC_CITY_OPTIONS,
    approvalStatus: "confirmed_business_rule",
  },
  {
    id: "field-address-line",
    key: "addressLine",
    programmeScope: "common",
    section: "residential_info",
    order: 2,
    labelMr: "संपूर्ण रहिवासी पत्ता (नमुना)",
    labelEn: "Complete Residential Address (Demo)",
    placeholderMr: "काल्पनिक घर क्र., भाग, सांगली / मिरज / कुपवाड",
    placeholderEn: "Fictional House No., Locality, Sangli / Miraj / Kupwad",
    helpTextMr: "सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील काल्पनिक पत्ता भरा.",
    helpTextEn: "Enter a fictional demonstration address within SMKC limits.",
    inputType: "textarea",
    requiredForDemo: true,
    approvalStatus: "technical_validation",
  },
  {
    id: "field-ward-number",
    key: "wardNumber",
    programmeScope: "common",
    section: "residential_info",
    order: 3,
    labelMr: "प्रभाग / वॉर्ड क्रमांक (तात्पुरता)",
    labelEn: "Ward Number (Provisional)",
    placeholderMr: "उदा. प्रभाग १ (अधिकृत यादी प्रलंबित)",
    placeholderEn: "e.g., Ward 1 (official list pending)",
    helpTextMr: "अधिकृत प्रभाग मास्टर डेटा अद्याप जोडलेला नाही; हा रकाना तात्पुरता आहे.",
    helpTextEn: "Provisional input only until verified municipal ward master data is supplied.",
    inputType: "text",
    requiredForDemo: false,
    approvalStatus: "pending_departmental_decision",
  },
  {
    id: "field-pin-code",
    key: "pinCode",
    programmeScope: "common",
    section: "residential_info",
    order: 4,
    labelMr: "पिन कोड (६ अंकी)",
    labelEn: "PIN Code (6 digits)",
    placeholderMr: "उदा. 416416",
    placeholderEn: "e.g., 416416",
    helpTextMr: "केवळ ६ अंकी पिन कोड स्वरूप तपासणी.",
    helpTextEn: "6-digit technical format check only.",
    inputType: "tel",
    requiredForDemo: true,
    approvalStatus: "technical_validation",
  },
  {
    id: "field-residence-proof-type",
    key: "residenceProofType",
    programmeScope: "common",
    section: "residential_info",
    order: 5,
    labelMr: "प्रस्तावित रहिवासी पुराव्याचा प्रकार",
    labelEn: "Proposed Residence Proof Type",
    helpTextMr: "अंतिम स्वीकृत रहिवासी पुरावे विभागीय मान्यतेच्या अधीन आहेत.",
    helpTextEn: "Final accepted local residence proof alternatives remain pending departmental approval.",
    inputType: "select",
    requiredForDemo: true,
    options: RESIDENCE_PROOF_OPTIONS,
    approvalStatus: "pending_departmental_decision",
  },
] as const;

export const PROGRAMME_DECLARATION_CONFIG: DeclarationConfiguration = {
  id: "decl-wcd-skill-2026",
  programmeCode: "SMKC-WCD-SKILL-2026",
  versionStatus: "provisional",
  approvalStatus: "pending_departmental_decision",
  titleMr: "प्रस्तावित स्वयंघोषणा व हमीपत्र (तात्पुरते स्वरूप)",
  titleEn: "Provisional Declaration and Undertaking",
  disclaimerMr:
    "महत्त्वाची टीप: खालील स्वयंघोषणा मजकूर प्राथमिक प्रस्तावावर आधारित असून अंतिम कायदेशीर मजकूर, स्वाक्षरी पद्धत व हमीपत्र स्वीकारण्याची प्रक्रिया विभागीय मंजुरीच्या प्रतीक्षेत आहे. हा चेकबॉक्स स्वाक्षरी केलेल्या प्रत्यक्ष हमीपत्राचा कायदेशीर पर्याय मानला जाणार नाही.",
  disclaimerEn:
    "Important Notice: This declaration wording is provisional and pending formal SMKC departmental approval. Checking this preview acknowledgement does not legally replace the physical signed undertaking document.",
  statementsMr: [
    "मी अर्जात दिलेली सर्व माहिती माझ्या माहितीप्रमाणे खरी व अचूक आहे.",
    "निवड झाल्यास मी संबंधित कौशल्य प्रशिक्षण अभ्यासक्रमास नियमित उपस्थित राहीन.",
    "प्रशिक्षण पूर्ण केल्यानंतर रोजगार किंवा स्वयंरोजगार करण्याची माझी तयारी आहे.",
  ],
  statementsEn: [
    "All information provided in this demonstration application form is true and accurate to the best of my knowledge.",
    "Upon selection, I agree to maintain regular attendance throughout the skill training programme.",
    "I am willing to pursue employment or self-employment opportunities after completing the training.",
  ],
  checkboxLabelMr:
    "मी वरील तात्पुरते स्वयंघोषणा विधान वाचले आहे आणि प्रात्यक्षिक पूर्वदृश्यासाठी ते मान्य करते.",
  checkboxLabelEn:
    "I have read the provisional declaration above and acknowledge it for this form preview.",
};

export const SYNTHETIC_SAMPLE_ATTACHMENTS: Record<string, SyntheticDocumentFixture> = {
  "doc-identity-aadhaar": {
    fileName: "demo-identity-placeholder.pdf",
    sizeBytes: 245760,
    mimeType: "application/pdf",
  },
  "doc-identity-secondary": {
    fileName: "demo-secondary-id-sample.pdf",
    sizeBytes: 198400,
    mimeType: "application/pdf",
  },
  "doc-age-lc-or-birth": {
    fileName: "demo-age-certificate-sample.pdf",
    sizeBytes: 286720,
    mimeType: "application/pdf",
  },
  "doc-education-7th": {
    fileName: "demo-7th-marksheet-sample.pdf",
    sizeBytes: 312320,
    mimeType: "application/pdf",
  },
  "doc-education-8th": {
    fileName: "demo-8th-marksheet-sample.pdf",
    sizeBytes: 318464,
    mimeType: "application/pdf",
  },
  "doc-education-10th": {
    fileName: "demo-ssc-marksheet-sample.pdf",
    sizeBytes: 358400,
    mimeType: "application/pdf",
  },
  "doc-education-12th": {
    fileName: "demo-hsc-marksheet-sample.pdf",
    sizeBytes: 372736,
    mimeType: "application/pdf",
  },
  "doc-residence-smkc": {
    fileName: "demo-smkc-residence-bill.pdf",
    sizeBytes: 274432,
    mimeType: "application/pdf",
  },
  "doc-other-photos": {
    fileName: "demo-passport-photo-sample.jpg",
    sizeBytes: 143360,
    mimeType: "image/jpeg",
  },
  "doc-other-undertaking": {
    fileName: "demo-signed-undertaking.pdf",
    sizeBytes: 229376,
    mimeType: "application/pdf",
  },
  "doc-other-bank-passbook": {
    fileName: "demo-bank-passbook-conditional.pdf",
    sizeBytes: 262144,
    mimeType: "application/pdf",
  },
  "doc-other-income": {
    fileName: "demo-income-certificate-conditional.pdf",
    sizeBytes: 245760,
    mimeType: "application/pdf",
  },
  "doc-other-ration-category": {
    fileName: "demo-ration-category-conditional.pdf",
    sizeBytes: 215040,
    mimeType: "application/pdf",
  },
  "doc-other-caste": {
    fileName: "demo-caste-certificate-conditional.pdf",
    sizeBytes: 294912,
    mimeType: "application/pdf",
  },
};

export const MOCK_UPLOAD_POLICY = {
  allowedMimeTypes: ["application/pdf", "image/jpeg", "image/png"] as const,
  allowedExtensionsLabel: "PDF, JPG, PNG",
  maxFileSizeBytes: 5 * 1024 * 1024, // 5 MB aligned with .env.example MAX_UPLOAD_SIZE_BYTES
  maxFileSizeLabel: "5 MB",
} as const;

export function createInitialApplicationFormState(): ApplicationFormState {
  return {
    activeStepIndex: 0,
    personal: {
      fullName: "",
      gender: "female",
      dateOfBirth: "",
      mobileNumber: "",
      email: "",
      highestEducation: "",
    },
    residential: {
      city: "",
      addressLine: "",
      wardNumber: "",
      pinCode: "",
      residenceProofType: "",
    },
    eligibilityResponses: {},
    mockAttachments: {},
    declarationAccepted: false,
  };
}

export function createSyntheticDemoState(
  course: CourseDetailViewModel,
  eligibilityQuestions: readonly EligibilityQuestionItem[]
): Partial<ApplicationFormState> {
  const educationValueByStandard = {
    "7th": "7th_pass",
    "8th": "8th_pass",
    "10th": "10th_ssc",
    "12th": "12th_hsc",
  } as const;

  const eligibilityResponses: ApplicationFormState["eligibilityResponses"] = {};
  for (const question of eligibilityQuestions) {
    eligibilityResponses[question.criterionId] =
      question.responseType === "education_level"
        ? {
            answer: "yes",
            selectedEducation:
              educationValueByStandard[course.educationStandard],
          }
        : { answer: question.responseType === "acknowledgement" ? "acknowledged" : "yes" };
  }

  return {
    personal: {
      fullName: "Kum. Sample Citizen Applicant",
      gender: "female",
      dateOfBirth: "2001-05-15",
      mobileNumber: "9000000000",
      email: "sample.applicant@example.invalid",
      highestEducation: educationValueByStandard[course.educationStandard],
    },
    residential: {
      city: "sangli",
      addressLine: "Sample Civic Demo Residence, Near Municipal Circle, Sangli",
      wardNumber: "Demo Ward 01",
      pinCode: "416416",
      residenceProofType: "electricity_bill",
    },
    eligibilityResponses,
  };
}

function classifyCriterionResponseType(
  criterion: CourseCriterionDetail
): EligibilityResponseType {
  if (criterion.order === 1) {
    return "education_level";
  }

  if (criterion.requirementClassification === "required_aavashyak") {
    return "yes_no";
  }

  // Objective readiness/attendance/hygiene/safety or interest declarations map cleanly:
  // order 5 is consistently employment/self-employment willingness -> explicit Yes/No prompt;
  // other desirable statements -> informational acknowledgement or Yes/No confirmation.
  if (criterion.order === 3) {
    return "acknowledgement";
  }

  return "yes_no";
}

/**
 * Generates dynamic, source-linked eligibility questions strictly from a course's
 * original Excel `generalCriteria` (excluding `entryType === "note"`, which renders
 * cleanly inside a separate legal informational callout box for Driving).
 */
export function buildCourseEligibilityQuestions(
  course: CourseDetailViewModel
): readonly EligibilityQuestionItem[] {
  return course.generalCriteria.map((criterion) => {
    const criterionId = `${course.courseCode}-CR-${criterion.order}`;
    const responseType = classifyCriterionResponseType(criterion);

    const approvalStatus =
      criterion.requirementClassification === "required_aavashyak"
        ? "proposed_departmental_requirement"
        : criterion.requirementClassification === "expected_apekshit"
          ? "pending_departmental_decision"
          : "conditional_requirement";

    const promptMr =
      responseType === "education_level"
        ? `निकष क्र. ${criterion.order} संदर्भात आपली शैक्षणिक पात्रता नोंदवा (केवळ माहितीसाठी):`
        : responseType === "acknowledgement"
          ? `निकष क्र. ${criterion.order} बाबत स्व-नोंदणी पुष्टी:`
          : `निकष क्र. ${criterion.order} संदर्भात आपला होय / नाही प्रतिसाद निवडा:`;

    const promptEn =
      responseType === "education_level"
        ? `Criterion #${criterion.order} — Select or confirm your educational qualification (informational only):`
        : responseType === "acknowledgement"
          ? `Criterion #${criterion.order} — Self-declaration acknowledgement:`
          : `Criterion #${criterion.order} — Select your response (Yes / No):`;

    return {
      questionId: `q-${course.slug}-${criterion.order}`,
      criterionId,
      courseCode: course.courseCode,
      slug: course.slug,
      order: criterion.order,
      textMr: criterion.textMr,
      textEn: criterion.textEn,
      englishReviewStatus: criterion.englishReviewStatus,
      requirementClassification: criterion.requirementClassification,
      marathiKeyword: criterion.marathiKeyword,
      responseType,
      promptMr,
      promptEn,
      options:
        responseType === "education_level" ? EDUCATION_LEVEL_OPTIONS : undefined,
      approvalStatus,
    };
  });
}

export function buildCourseApplicationFormDefinition(
  course: CourseDetailViewModel
): CourseApplicationFormDefinition {
  return {
    programmeCode: course.programmeCode,
    course,
    personalFields: COMMON_PERSONAL_FIELDS,
    residentialFields: COMMON_RESIDENTIAL_FIELDS,
    eligibilityQuestions: buildCourseEligibilityQuestions(course),
    documentItems: course.documentRequirements,
    higherQualificationPolicy: course.higherQualificationPolicy,
    declaration: PROGRAMME_DECLARATION_CONFIG,
  };
}
