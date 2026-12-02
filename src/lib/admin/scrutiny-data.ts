import { buildCourseEligibilityQuestions } from "@/config/application-form.config";
import { normalizeApplicationReferenceInput } from "@/config/application-status.config";
import { getAllCourseDetails } from "@/lib/courses/course-detail";
import { buildAdminScrutinyRecord } from "@/lib/admin/scrutiny-logic";
import {
  SYNTHETIC_SCRUTINY_DETAILS_BY_REF,
  SYNTHETIC_TRACKING_RECORDS,
} from "@/mocks/application-fixtures";
import type { AdminScrutinyRecord } from "@/types/scrutiny";

/**
 * Assembles the full synthetic initial scrutiny dataset on the server (guarded
 * behind isDevelopmentFormPreviewEnabled in Admin layouts and pages) from the
 * canonical shared tracking fixtures and validated Excel courses.
 */
export function getInitialAdminScrutinyRecords(): readonly AdminScrutinyRecord[] {
  const courses = getAllCourseDetails();
  const courseBySlug = new Map(courses.map((c) => [c.slug, c]));

  return SYNTHETIC_TRACKING_RECORDS.map((tracking) => {
    const course = courseBySlug.get(tracking.courseSlug);
    if (!course) {
      throw new Error(
        `Missing course master definition for slug "${tracking.courseSlug}".`
      );
    }

    const seed = SYNTHETIC_SCRUTINY_DETAILS_BY_REF[tracking.applicationNumber];
    if (!seed) {
      throw new Error(
        `Missing synthetic scrutiny seed fixture for "${tracking.applicationNumber}".`
      );
    }

    const eligibilityQuestions = buildCourseEligibilityQuestions(course);
    return buildAdminScrutinyRecord(
      tracking,
      course,
      eligibilityQuestions,
      seed
    );
  });
}

export function findScrutinyRecordByReference(
  rawReference: string,
  records: readonly AdminScrutinyRecord[] = getInitialAdminScrutinyRecords()
): AdminScrutinyRecord | undefined {
  const normalized = normalizeApplicationReferenceInput(rawReference);
  if (!normalized) {
    return undefined;
  }

  return records.find(
    (entry) => entry.tracking.applicationNumber === normalized
  );
}
