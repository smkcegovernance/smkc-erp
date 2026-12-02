import type {
  DocumentRequirementStatus,
  EducationStandard,
  HigherQualificationSubstitutionPolicy,
  PreliminaryDocumentItem,
  RequirementClassification,
} from "@/types/course";

/**
 * Configurable preliminary document requirements framework for SMKC Women's Skill
 * Training Programme courses.
 *
 * IMPORTANT:
 * - All items below reflect preliminary planning rules subject to formal
 *   departmental sign-off (tracked in docs/12-pending-decisions.md).
 * - Do not enforce uploads, Aadhaar mandates, or higher-qualification substitution
 *   in frontend logic until SMKC confirmation is documented.
 */
export interface DocumentRequirementsPolicyConfig {
  higherQualificationSubstitution: HigherQualificationSubstitutionPolicy;
  aadhaarLegalApprovalPending: boolean;
  proposedPhotographRange: string;
}

export const DOCUMENT_FRAMEWORK_CONFIG: DocumentRequirementsPolicyConfig = {
  higherQualificationSubstitution: "pending_departmental_decision",
  aadhaarLegalApprovalPending: true,
  proposedPhotographRange: "2–3",
};

interface EducationDocumentTemplate {
  titleMr: string;
  titleEn: string;
  descriptionExpectedMr: string;
  descriptionExpectedEn: string;
  descriptionRequiredMr: string;
  descriptionRequiredEn: string;
}

const EDUCATION_DOCUMENT_BY_STANDARD: Record<
  EducationStandard,
  EducationDocumentTemplate
> = {
  "7th": {
    titleMr: "इयत्ता ७ वी उत्तीर्ण गुणपत्रिका किंवा प्रमाणपत्र",
    titleEn: "7th Standard Marksheet or Passing Certificate",
    descriptionExpectedMr:
      "अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार ७ वी उत्तीर्ण 'अपेक्षित' आहे. विभागीय अंतिम मंजुरी मिळेपर्यंत हा दस्तऐवज बिनशर्त अनिवार्य मानला जात नाही.",
    descriptionExpectedEn:
      "Course Excel criteria list 7th pass as Expected (अपेक्षित). Not treated as unconditionally mandatory until confirmed by the department.",
    descriptionRequiredMr:
      "प्रस्तावित शैक्षणिक पात्रता पुरावा (विभागीय अंतिम यादीच्या अधीन).",
    descriptionRequiredEn:
      "Proposed educational qualification proof (subject to final departmental checklist approval).",
  },
  "8th": {
    titleMr: "इयत्ता ८ वी उत्तीर्ण गुणपत्रिका किंवा प्रमाणपत्र",
    titleEn: "8th Standard Marksheet or Passing Certificate",
    descriptionExpectedMr:
      "अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार ८ वी उत्तीर्ण 'अपेक्षित' आहे. विभागीय अंतिम मंजुरी मिळेपर्यंत हा दस्तऐवज बिनशर्त अनिवार्य मानला जात नाही.",
    descriptionExpectedEn:
      "Course Excel criteria list 8th pass as Expected (अपेक्षित). Not treated as unconditionally mandatory until confirmed by the department.",
    descriptionRequiredMr:
      "प्रस्तावित शैक्षणिक पात्रता पुरावा (विभागीय अंतिम यादीच्या अधीन).",
    descriptionRequiredEn:
      "Proposed educational qualification proof (subject to final departmental checklist approval).",
  },
  "10th": {
    titleMr: "एस.एस.सी. (इयत्ता १० वी) गुणपत्रिका किंवा उत्तीर्ण प्रमाणपत्र",
    titleEn: "SSC (10th Standard) Marksheet or Passing Certificate",
    descriptionExpectedMr:
      "प्रस्तावित शैक्षणिक पात्रता पुरावा (विभागीय पुष्टी प्रलंबित).",
    descriptionExpectedEn:
      "Proposed educational qualification proof (subject to departmental confirmation).",
    descriptionRequiredMr:
      "अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार किमान १० वी उत्तीर्ण 'आवश्यक' आहे (अंतिम दस्तऐवज सूची विभागीय पुष्टीच्या अधीन).",
    descriptionRequiredEn:
      "Course Excel criteria state minimum 10th pass as Required (आवश्यक); final accepted document format remains subject to departmental approval.",
  },
  "12th": {
    titleMr: "एच.एस.सी. (इयत्ता १२ वी) गुणपत्रिका किंवा उत्तीर्ण प्रमाणपत्र",
    titleEn: "HSC (12th Standard) Marksheet or Passing Certificate",
    descriptionExpectedMr:
      "प्रस्तावित शैक्षणिक पात्रता पुरावा (विभागीय पुष्टी प्रलंबित).",
    descriptionExpectedEn:
      "Proposed educational qualification proof (subject to departmental confirmation).",
    descriptionRequiredMr:
      "अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार किमान १२ वी उत्तीर्ण 'आवश्यक' आहे (अंतिम दस्तऐवज सूची विभागीय पुष्टीच्या अधीन).",
    descriptionRequiredEn:
      "Course Excel criteria state minimum 12th pass as Required (आवश्यक); final accepted document format remains subject to departmental approval.",
  },
};

export function buildEducationalProofDocument(
  educationStandard: EducationStandard,
  classification: RequirementClassification,
  policy: DocumentRequirementsPolicyConfig = DOCUMENT_FRAMEWORK_CONFIG
): PreliminaryDocumentItem {
  const template = EDUCATION_DOCUMENT_BY_STANDARD[educationStandard];
  const isExpected = classification === "expected_apekshit";

  // Rules guard: Courses marked "अपेक्षित" must NOT be labeled unconditionally mandatory.
  const status: DocumentRequirementStatus = isExpected
    ? "pending_confirmation"
    : "proposed_mandatory";

  return {
    id: `doc-education-${educationStandard}`,
    category: "education",
    status,
    titleMr: template.titleMr,
    titleEn: template.titleEn,
    descriptionMr: isExpected
      ? template.descriptionExpectedMr
      : template.descriptionRequiredMr,
    descriptionEn: isExpected
      ? template.descriptionExpectedEn
      : template.descriptionRequiredEn,
    isDynamicEducationProof: true,
    higherQualificationPolicy: policy.higherQualificationSubstitution,
  };
}

const STATIC_IDENTITY_AND_AGE_DOCUMENTS: readonly PreliminaryDocumentItem[] = [
  {
    id: "doc-identity-aadhaar",
    category: "identity_age",
    status: "proposed_mandatory",
    titleMr: "आधार कार्ड",
    titleEn: "Aadhaar Card",
    descriptionMr:
      "प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.",
    descriptionEn:
      "Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.",
  },
  {
    id: "doc-identity-secondary",
    category: "identity_age",
    status: "optional",
    titleMr: "पॅन कार्ड किंवा मतदार ओळखपत्र",
    titleEn: "PAN Card or Voter ID",
    descriptionMr: "उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.",
    descriptionEn: "Optional secondary identity proof, if available.",
  },
  {
    id: "doc-age-lc-or-birth",
    category: "identity_age",
    status: "pending_confirmation",
    titleMr: "शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र",
    titleEn: "School Leaving Certificate or Birth Certificate",
    descriptionMr:
      "वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.",
    descriptionEn:
      "Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.",
  },
];

const STATIC_RESIDENCE_DOCUMENTS: readonly PreliminaryDocumentItem[] = [
  {
    id: "doc-residence-smkc",
    category: "residence",
    status: "pending_confirmation",
    titleMr: "सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा",
    titleEn: "Local Residence Proof (SMKC Municipal Limits)",
    descriptionMr:
      "सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).",
    descriptionEn:
      "Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).",
    alternativesMr: [
      "रेशन कार्ड",
      "वीज बिल",
      "घरपट्टी पावती",
      "रहिवासी दाखला",
    ],
    alternativesEn: [
      "Ration Card",
      "Electricity Bill",
      "House Tax Receipt",
      "Residence Certificate",
    ],
  },
];

const STATIC_OTHER_DOCUMENTS: readonly PreliminaryDocumentItem[] = [
  {
    id: "doc-other-photos",
    category: "other",
    status: "pending_confirmation",
    titleMr: `अलीकडील पासपोर्ट आकाराची छायाचित्रे (${DOCUMENT_FRAMEWORK_CONFIG.proposedPhotographRange})`,
    titleEn: `Recent Passport-Size Photographs (${DOCUMENT_FRAMEWORK_CONFIG.proposedPhotographRange})`,
    descriptionMr:
      "प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.",
    descriptionEn:
      "2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.",
  },
  {
    id: "doc-other-undertaking",
    category: "other",
    status: "proposed_mandatory",
    titleMr: "स्वाक्षरी केलेले हमीपत्र",
    titleEn: "Signed Undertaking",
    descriptionMr:
      "प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).",
    descriptionEn:
      "Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).",
  },
  {
    id: "doc-other-bank-passbook",
    category: "other",
    status: "conditional",
    titleMr: "बँक पासबुक प्रत",
    titleEn: "Bank Passbook Copy",
    descriptionMr:
      "अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.",
    descriptionEn:
      "Conditional — required only if stipend or financial assistance applies under approved scheme terms.",
  },
  {
    id: "doc-other-income",
    category: "other",
    status: "conditional",
    titleMr: "उत्पन्नाचा दाखला",
    titleEn: "Income Certificate",
    descriptionMr:
      "अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.",
    descriptionEn:
      "Conditional — required where applicable under approved departmental rules.",
  },
  {
    id: "doc-other-ration-category",
    category: "other",
    status: "conditional",
    titleMr: "रेशन कार्ड प्रवर्ग तपशील",
    titleEn: "Ration Card Category Details",
    descriptionMr:
      "अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.",
    descriptionEn:
      "Conditional — where ration card category verification applies.",
  },
  {
    id: "doc-other-caste",
    category: "other",
    status: "conditional",
    titleMr: "जात प्रमाणपत्र",
    titleEn: "Caste Certificate",
    descriptionMr:
      "अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.",
    descriptionEn:
      "Conditional — where applicable under approved departmental rules.",
  },
];

/**
 * Returns the complete preliminary document requirements checklist for a course,
 * dynamically substituting its educational qualification document proof while
 * retaining distinct status labels (`proposed_mandatory`, `optional`, `conditional`,
 * `pending_confirmation`) and configurable higher-qualification substitution policy.
 */
export function getCourseDocumentRequirements(
  educationStandard: EducationStandard,
  classification: RequirementClassification,
  policy: DocumentRequirementsPolicyConfig = DOCUMENT_FRAMEWORK_CONFIG
): readonly PreliminaryDocumentItem[] {
  const educationDoc = buildEducationalProofDocument(
    educationStandard,
    classification,
    policy
  );

  return [
    ...STATIC_IDENTITY_AND_AGE_DOCUMENTS,
    educationDoc,
    ...STATIC_RESIDENCE_DOCUMENTS,
    ...STATIC_OTHER_DOCUMENTS,
  ];
}
