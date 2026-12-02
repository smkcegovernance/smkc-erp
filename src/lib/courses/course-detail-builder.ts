import type {
  CourseCriterionDetail,
  CourseDefinition,
  CourseDerivedMetadata,
  CourseDetailViewModel,
  CourseEnglishTranslation,
  HigherQualificationSubstitutionPolicy,
  PreliminaryDocumentItem,
} from "@/types/course";

/**
 * Pure TypeScript assembly function for CourseDetailViewModel with zero runtime
 * path-alias dependencies so it can be unit-tested directly under Node's test runner.
 */
export function assembleCourseDetailViewModel(
  course: CourseDefinition,
  metadata: CourseDerivedMetadata,
  translation: CourseEnglishTranslation,
  documentRequirements: readonly PreliminaryDocumentItem[],
  higherQualificationPolicy: HigherQualificationSubstitutionPolicy
): CourseDetailViewModel {
  const firstCriterion = course.criteria[0];
  if (!firstCriterion) {
    throw new Error(`Missing criteria for Excel course "${course.slug}"`);
  }

  const mappedCriteria: CourseCriterionDetail[] = course.criteria.map(
    (criterion) => {
      const translatedItem = translation.criteriaEn.find(
        (entry) => entry.order === criterion.order
      );

      return {
        order: criterion.order,
        entryType: criterion.entryType,
        rawLineMr: criterion.rawLineMr,
        textMr: criterion.textMr,
        textEn: translatedItem?.textEn ?? criterion.textMr,
        englishReviewStatus: translatedItem?.reviewStatus ?? "pending_review",
        marathiKeyword: criterion.marathiKeyword,
        requirementClassification: criterion.requirementClassification,
      };
    }
  );

  const generalCriteria = mappedCriteria.filter(
    (item) => item.entryType === "criterion"
  );
  const specialNotes = mappedCriteria.filter(
    (item) => item.entryType === "note"
  );
  const firstMappedCriterion = mappedCriteria[0];

  return {
    courseCode: course.courseCode,
    programmeCode: course.programmeCode,
    srNo: course.srNo,
    slug: course.slug,
    courseName: course.courseName,
    courseLabelMr: metadata.courseLabelMr,
    labelMrReviewStatus: metadata.labelMrReviewStatus,
    durationOriginal: course.durationOriginal,
    durationDays: course.durationDays,
    durationMr: translation.durationMr,
    durationEn: translation.durationEn,
    seatCapacity: course.seatCapacity,
    applicationLimit: course.applicationLimit,
    educationStandard: metadata.educationStandard,
    educationCriterionMr: firstCriterion.textMr,
    educationCriterionEn:
      firstMappedCriterion?.textEn ?? firstCriterion.textMr,
    educationEnReviewStatus:
      firstMappedCriterion?.englishReviewStatus ?? "pending_review",
    educationRequirementClassification:
      metadata.educationRequirementClassification,
    educationMarathiKeyword: metadata.educationMarathiKeyword,
    iconKey: metadata.iconKey,
    allCriteria: mappedCriteria,
    generalCriteria,
    specialNotes,
    higherQualificationPolicy,
    documentRequirements,
  };
}
