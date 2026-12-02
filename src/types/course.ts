/**
 * Strongly typed course master data models extracted from
 * references/Kaushalya_Prashikshan_Course_Criteria.xlsx
 * and structured for future Oracle Database migration.
 */

export type CriterionEntryType = "criterion" | "note";

export type MarathiRequirementKeyword = "आवश्यक" | "अपेक्षित";

export type RequirementClassification =
  | "required_aavashyak"
  | "expected_apekshit"
  | "desirable_statement";

export type TranslationReviewStatus = "pending_review" | "approved";

export type EducationStandard = "7th" | "8th" | "10th" | "12th";

export type CourseIconKey =
  | "accounting"
  | "tax"
  | "design"
  | "typing"
  | "office"
  | "tailoring"
  | "mehndi"
  | "bakery"
  | "appliances"
  | "embroidery"
  | "zardozi"
  | "social"
  | "nail"
  | "food"
  | "ai"
  | "beauty"
  | "cooking"
  | "driving"
  | "craft";

export interface CourseDerivedMetadata {
  slug: string;
  srNo: number;
  educationStandard: EducationStandard;
  educationRequirementClassification: RequirementClassification;
  educationMarathiKeyword: MarathiRequirementKeyword;
  /** Separately maintained Marathi display/search label (pending official departmental confirmation) */
  courseLabelMr: string;
  labelMrReviewStatus: TranslationReviewStatus;
  iconKey: CourseIconKey;
}

export type DocumentRequirementCategory =
  | "identity_age"
  | "education"
  | "residence"
  | "other";

export type DocumentRequirementStatus =
  | "proposed_mandatory"
  | "optional"
  | "conditional"
  | "pending_confirmation";

export type HigherQualificationSubstitutionPolicy =
  | "pending_departmental_decision"
  | "allowed"
  | "not_allowed";

export interface PreliminaryDocumentItem {
  id: string;
  category: DocumentRequirementCategory;
  status: DocumentRequirementStatus;
  titleMr: string;
  titleEn: string;
  descriptionMr: string;
  descriptionEn: string;
  alternativesMr?: readonly string[];
  alternativesEn?: readonly string[];
  isDynamicEducationProof?: boolean;
  higherQualificationPolicy?: HigherQualificationSubstitutionPolicy;
}

export interface CourseCriterionDetail {
  order: number;
  entryType: CriterionEntryType;
  rawLineMr: string;
  textMr: string;
  textEn: string;
  englishReviewStatus: TranslationReviewStatus;
  marathiKeyword: MarathiRequirementKeyword | null;
  requirementClassification: RequirementClassification;
}

export interface CourseDetailViewModel {
  courseCode: string;
  programmeCode: string;
  srNo: number;
  slug: string;
  courseName: string;
  courseLabelMr: string;
  labelMrReviewStatus: TranslationReviewStatus;
  durationOriginal: string;
  durationDays: number;
  durationMr: string;
  durationEn: string;
  seatCapacity: number;
  applicationLimit: number;
  educationStandard: EducationStandard;
  educationCriterionMr: string;
  educationCriterionEn: string;
  educationEnReviewStatus: TranslationReviewStatus;
  educationRequirementClassification: RequirementClassification;
  educationMarathiKeyword: MarathiRequirementKeyword;
  iconKey: CourseIconKey;
  allCriteria: readonly CourseCriterionDetail[];
  generalCriteria: readonly CourseCriterionDetail[];
  specialNotes: readonly CourseCriterionDetail[];
  higherQualificationPolicy: HigherQualificationSubstitutionPolicy;
  documentRequirements: readonly PreliminaryDocumentItem[];
}

export interface CourseCriterion {
  /** 1-based original order within the Excel cell */
  order: number;
  /** Distinguishes general eligibility criteria from explicit notes ("टीप :") */
  entryType: CriterionEntryType;
  /** Exact raw line from Excel including original bullet marker */
  rawLineMr: string;
  /** Exact Marathi criterion text without leading bullet, never rewritten or paraphrased */
  textMr: string;
  /** Preserves literal presence of "आवश्यक" vs "अपेक्षित" in Marathi text */
  marathiKeyword: MarathiRequirementKeyword | null;
  /** Machine-readable classification retaining the distinction between आवश्यक and अपेक्षित */
  requirementClassification: RequirementClassification;
}

export interface CourseDefinition {
  /** Deterministic course identifier aligned with future Oracle COURSES.COURSE_CODE */
  courseCode: string;
  /** Initial programme identifier aligned with future Oracle PROGRAMMES.PROGRAMME_CODE */
  programmeCode: string;
  /** Original Sr. No. from Excel */
  srNo: number;
  /** Unique URL-friendly slug */
  slug: string;
  /** Exact course name from Excel column "कोर्सचे नाव" */
  courseName: string;
  /** Exact duration text from Excel column "कालावधी" */
  durationOriginal: string;
  /** Parsed numeric duration in days for Oracle NUMBER column */
  durationDays: number;
  /** Exact seat count / application limit from Excel column "संख्या" */
  seatCapacity: number;
  /** Confirmed rule: course-wise application limit matches Excel seat capacity unless revised */
  applicationLimit: number;
  /** Original Marathi criteria and notes in original order */
  criteria: readonly CourseCriterion[];
}

export interface CourseDatasetMetadata {
  sourceFile: string;
  worksheetName: string;
  organizationHeaderMr: string;
  departmentHeaderMr: string;
  titleHeaderMr: string;
  extractedAtIso: string;
  totalCourses: number;
  totalListedSeats: number;
  totalCriteriaAndNotes: number;
  excelTotalRowLabel: string;
  excelTotalRowValue: number;
}

export interface CourseCatalog {
  metadata: CourseDatasetMetadata;
  courses: readonly CourseDefinition[];
}

export interface CourseCriterionEnglishTranslation {
  order: number;
  textEn: string;
  reviewStatus: TranslationReviewStatus;
}

export interface CourseEnglishTranslation {
  slug: string;
  srNo: number;
  courseNameEn: string;
  durationEn: string;
  durationMr: string;
  translationReviewStatus: TranslationReviewStatus;
  criteriaEn: readonly CourseCriterionEnglishTranslation[];
}

export interface OracleCourseMigrationRecord {
  COURSE_CODE: string;
  PROGRAMME_CODE: string;
  SR_NO: number;
  SLUG: string;
  COURSE_NAME: string;
  DURATION_TEXT: string;
  DURATION_DAYS: number;
  SEAT_CAPACITY: number;
  APPLICATION_LIMIT: number;
  IS_ACTIVE: 1 | 0;
}

export interface OracleCourseCriterionMigrationRecord {
  COURSE_CODE: string;
  DISPLAY_ORDER: number;
  ENTRY_TYPE: "CRITERION" | "NOTE";
  REQUIREMENT_CLASS: "REQUIRED_AAVASHYAK" | "EXPECTED_APEKSHIT" | "DESIRABLE_STATEMENT";
  MARATHI_KEYWORD: MarathiRequirementKeyword | null;
  CRITERION_TEXT_MR: string;
  CRITERION_TEXT_EN: string | null;
  EN_REVIEW_STATUS: "PENDING_REVIEW" | "APPROVED";
}
