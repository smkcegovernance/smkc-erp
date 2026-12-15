import "server-only";
import type {
  ExternalCourseDetailDto,
  ExternalCourseSummaryDto,
} from "./public-api";
import type {
  CourseCriterionDetail,
  CourseDetailViewModel,
  PreliminaryDocumentItem,
} from "@/types/course";

export function mergeExternalCourseDetail(
  configured: CourseDetailViewModel,
  external: ExternalCourseDetailDto
): CourseDetailViewModel {
  const criteria: CourseCriterionDetail[] = external.criteria.map(
    (criterion, index) => ({
      order: criterion.displayOrder || index + 1,
      entryType: criterion.entryType,
      rawLineMr: criterion.rawLineMr,
      textMr: criterion.criterionTextMr,
      textEn: criterion.criterionTextEn ?? criterion.criterionTextMr,
      englishReviewStatus: criterion.enReviewStatus,
      marathiKeyword:
        criterion.marathiKeyword === "आवश्यक" ||
        criterion.marathiKeyword === "अपेक्षित"
          ? criterion.marathiKeyword
          : null,
      requirementClassification: criterion.requirementClass,
    })
  );

  const documents: PreliminaryDocumentItem[] =
    external.documentRequirements.map((requirement) => {
      const local = configured.documentRequirements.find(
        (item) =>
          requirement.docRequirementId ===
          `${configured.courseCode}-doc-${item.id}`
      );
      return {
        ...local,
        id: local?.id ?? requirement.documentCode,
        category: requirement.category,
        status: requirement.requirementStatus,
        titleMr: requirement.titleMr,
        titleEn: requirement.titleEn,
        descriptionMr: requirement.descriptionMr,
        descriptionEn: requirement.descriptionEn,
        alternativesMr: local?.alternativesMr,
        alternativesEn: local?.alternativesEn,
        isDynamicEducationProof: local?.isDynamicEducationProof,
        higherQualificationPolicy: local?.higherQualificationPolicy,
      };
    });

  const summary = external.course;
  const firstCriterion = criteria[0] ?? configured.allCriteria[0];
  return {
    ...configured,
    courseCode: summary.courseCode,
    srNo: summary.srNo,
    slug: summary.slug,
    courseName: summary.courseName,
    courseLabelMr: summary.courseLabelMr,
    durationOriginal: summary.durationOriginal,
    durationDays: summary.durationDays,
    durationMr: summary.durationMr,
    durationEn: summary.durationEn,
    seatCapacity: summary.listedSeatCapacity,
    applicationLimit:
      summary.applicationLimit ?? configured.applicationLimit,
    educationCriterionMr:
      summary.qualificationBlock?.split(/\r?\n/, 1)[0]?.replace(/^•\s*/, "") ??
      firstCriterion?.textMr ??
      configured.educationCriterionMr,
    educationCriterionEn:
      firstCriterion?.textEn ?? configured.educationCriterionEn,
    allCriteria: criteria.length ? criteria : configured.allCriteria,
    generalCriteria: criteria.length
      ? criteria.filter((item) => item.entryType === "criterion")
      : configured.generalCriteria,
    specialNotes: criteria.length
      ? criteria.filter((item) => item.entryType === "note")
      : configured.specialNotes,
    documentRequirements: documents.length
      ? documents
      : configured.documentRequirements,
  };
}

export function isSameExternalCourse(
  configured: CourseDetailViewModel,
  external: ExternalCourseSummaryDto
) {
  return (
    configured.courseCode === external.courseCode &&
    configured.slug === external.slug
  );
}
