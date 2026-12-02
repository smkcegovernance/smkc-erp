import type {
  CourseIconKey,
  EducationStandard,
  MarathiRequirementKeyword,
  RequirementClassification,
  TranslationReviewStatus,
} from "@/types/course";

export type EducationFilterValue = "all" | EducationStandard;
export type DurationFilterValue = "all" | "30" | "45";

export interface CourseCatalogueItem {
  courseCode: string;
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
  educationStandard: EducationStandard;
  educationCriterionMr: string;
  educationCriterionEn: string;
  educationEnReviewStatus: TranslationReviewStatus;
  educationRequirementClassification: RequirementClassification;
  educationMarathiKeyword: MarathiRequirementKeyword;
  iconKey: CourseIconKey;
}

export interface CourseFilterCriteria {
  query: string;
  education: EducationFilterValue;
  duration: DurationFilterValue;
}

export interface ProgrammeSummaryStats {
  totalCourses: number;
  totalListedSeats: number;
  minDurationDays: number;
  maxDurationDays: number;
}

/**
 * Normalizes whitespace and lowercases search queries for case-insensitive matching.
 */
export function normalizeSearchQuery(rawQuery: string): string {
  return rawQuery.trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Derives programme-wide summary metrics strictly from a course list.
 */
export function computeProgrammeSummaryStats(
  courses: readonly { durationDays: number; seatCapacity: number }[]
): ProgrammeSummaryStats {
  const durations = courses.map((course) => course.durationDays);

  return {
    totalCourses: courses.length,
    totalListedSeats: courses.reduce((sum, course) => sum + course.seatCapacity, 0),
    minDurationDays: durations.length > 0 ? Math.min(...durations) : 0,
    maxDurationDays: durations.length > 0 ? Math.max(...durations) : 0,
  };
}

/**
 * Filters course catalogue items locally for discovery only.
 * Preserves original Excel serial-number order and never evaluates applicant eligibility.
 */
export function filterCourseCatalogue(
  items: readonly CourseCatalogueItem[],
  filters: CourseFilterCriteria
): CourseCatalogueItem[] {
  const normalizedQuery = normalizeSearchQuery(filters.query);

  return items
    .filter((item) => {
      if (
        filters.education !== "all" &&
        item.educationStandard !== filters.education
      ) {
        return false;
      }

      if (
        filters.duration !== "all" &&
        String(item.durationDays) !== filters.duration
      ) {
        return false;
      }

      if (normalizedQuery.length > 0) {
        const searchableText = [
          item.courseName,
          item.courseLabelMr,
          item.courseCode,
          String(item.srNo),
        ]
          .join(" ")
          .toLowerCase();

        return searchableText.includes(normalizedQuery);
      }

      return true;
    })
    .sort((a, b) => a.srNo - b.srNo);
}
