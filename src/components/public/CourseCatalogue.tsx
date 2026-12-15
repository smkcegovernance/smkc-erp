import { getCourseCatalogueItems } from "@/lib/courses/catalogue";
import type { ExternalCourseSummaryDto } from "@/lib/api/public-api";
import type { CourseCatalogueItem } from "@/lib/courses/catalogue-filter";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { CourseCatalogueClient } from "./CourseCatalogueClient";

interface CourseCatalogueProps {
  locale: SupportedLocale;
  dict: TranslationDictionary;
  liveCourses?: readonly ExternalCourseSummaryDto[];
}

/**
 * Server Component wrapper that reads the validated course configuration
 * and passes pre-mapped catalogue records to the interactive client view.
 */
export function CourseCatalogue({ locale, dict, liveCourses }: CourseCatalogueProps) {
  const configuredCourses = getCourseCatalogueItems();
  const configuredBySlug = new Map(
    configuredCourses.map((course) => [course.slug, course])
  );
  const sourceCourses = liveCourses ?? [];
  const courses: CourseCatalogueItem[] = liveCourses
    ? sourceCourses.map((live) => {
    const course = configuredBySlug.get(live.slug);
    if (!course) {
      throw new Error(
        `Oracle course "${live.slug}" is missing from the frontend presentation master`
      );
    }
    return {
      ...course,
      courseCode: live.courseCode,
      srNo: live.srNo,
      slug: live.slug,
      courseName: live.courseName,
      courseLabelMr: live.courseLabelMr,
      durationOriginal: live.durationOriginal,
      durationDays: live.durationDays,
      durationMr: live.durationMr,
      durationEn: live.durationEn,
      seatCapacity: live.listedSeatCapacity,
      educationCriterionMr:
        live.qualificationBlock?.split(/\r?\n/, 1)[0]?.replace(/^•\s*/, "") ??
        course.educationCriterionMr,
    };
  }).sort((a, b) => a.srNo - b.srNo)
    : configuredCourses;

  return (
    <CourseCatalogueClient
      courses={courses}
      locale={locale}
      labels={dict.catalogue}
    />
  );
}
