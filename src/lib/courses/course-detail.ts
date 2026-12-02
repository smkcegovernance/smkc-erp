import {
  SKILL_TRAINING_COURSES,
  getCourseBySlug,
} from "@/config/courses";
import { COURSE_METADATA_BY_SLUG } from "@/config/course-metadata";
import { COURSE_TRANSLATION_BY_SLUG } from "@/config/course-translations";
import {
  DOCUMENT_FRAMEWORK_CONFIG,
  getCourseDocumentRequirements,
} from "@/config/document-requirements";
import { assembleCourseDetailViewModel } from "@/lib/courses/course-detail-builder";
import type { CourseDetailViewModel } from "@/types/course";

export { assembleCourseDetailViewModel };

/**
 * Resolves full validated course detail view model by unique slug.
 * Returns undefined for unknown slugs so callers can trigger Next.js `notFound()`.
 */
export function getCourseDetailBySlug(
  slug: string
): CourseDetailViewModel | undefined {
  const course = getCourseBySlug(slug);
  if (!course) {
    return undefined;
  }

  const metadata = COURSE_METADATA_BY_SLUG.get(course.slug);
  const translation = COURSE_TRANSLATION_BY_SLUG.get(course.slug);

  if (!metadata || !translation) {
    throw new Error(
      `Missing derived metadata or English translation config for "${course.slug}"`
    );
  }

  const documentRequirements = getCourseDocumentRequirements(
    metadata.educationStandard,
    metadata.educationRequirementClassification,
    DOCUMENT_FRAMEWORK_CONFIG
  );

  return assembleCourseDetailViewModel(
    course,
    metadata,
    translation,
    documentRequirements,
    DOCUMENT_FRAMEWORK_CONFIG.higherQualificationSubstitution
  );
}

/**
 * Returns all 19 validated course detail view models in original Excel Sr. No. order.
 */
export function getAllCourseDetails(): CourseDetailViewModel[] {
  return [...SKILL_TRAINING_COURSES]
    .sort((a, b) => a.srNo - b.srNo)
    .map((course) => {
      const detail = getCourseDetailBySlug(course.slug);
      if (!detail) {
        throw new Error(`Unable to build detail model for "${course.slug}"`);
      }
      return detail;
    });
}
