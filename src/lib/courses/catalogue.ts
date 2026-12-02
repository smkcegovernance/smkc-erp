import { SKILL_TRAINING_COURSES } from "@/config/courses";
import { COURSE_METADATA_BY_SLUG } from "@/config/course-metadata";
import { COURSE_TRANSLATION_BY_SLUG } from "@/config/course-translations";
import {
  computeProgrammeSummaryStats,
  type CourseCatalogueItem,
  type ProgrammeSummaryStats,
} from "./catalogue-filter";

export * from "./catalogue-filter";

export function getProgrammeSummaryStats(): ProgrammeSummaryStats {
  return computeProgrammeSummaryStats(SKILL_TRAINING_COURSES);
}

/**
 * Builds the read-only catalogue view model list from validated Excel course records,
 * derived education metadata, and separately marked English/Marathi display labels.
 * Always preserves original Excel Sr. No. ordering.
 */
export function getCourseCatalogueItems(): CourseCatalogueItem[] {
  return [...SKILL_TRAINING_COURSES]
    .sort((a, b) => a.srNo - b.srNo)
    .map((course) => {
      const metadata = COURSE_METADATA_BY_SLUG.get(course.slug);
      const translation = COURSE_TRANSLATION_BY_SLUG.get(course.slug);
      const firstCriterion = course.criteria[0];
      const firstCriterionEn = translation?.criteriaEn.find(
        (item) => item.order === 1
      );

      if (!metadata || !firstCriterion) {
        throw new Error(
          `Incomplete derived metadata or Excel criteria for course "${course.slug}"`
        );
      }

      return {
        courseCode: course.courseCode,
        srNo: course.srNo,
        slug: course.slug,
        courseName: course.courseName,
        courseLabelMr: metadata.courseLabelMr,
        labelMrReviewStatus: metadata.labelMrReviewStatus,
        durationOriginal: course.durationOriginal,
        durationDays: course.durationDays,
        durationMr: translation?.durationMr ?? course.durationOriginal,
        durationEn: translation?.durationEn ?? course.durationOriginal,
        seatCapacity: course.seatCapacity,
        educationStandard: metadata.educationStandard,
        educationCriterionMr: firstCriterion.textMr,
        educationCriterionEn:
          firstCriterionEn?.textEn ?? firstCriterion.textMr,
        educationEnReviewStatus:
          firstCriterionEn?.reviewStatus ?? "pending_review",
        educationRequirementClassification:
          metadata.educationRequirementClassification,
        educationMarathiKeyword: metadata.educationMarathiKeyword,
        iconKey: metadata.iconKey,
      };
    });
}
