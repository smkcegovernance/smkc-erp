import rawCatalog from "./courses.generated.json";
import { COURSE_TRANSLATION_BY_SLUG } from "./course-translations";
import type {
  CourseCatalog,
  CourseDefinition,
  CourseEnglishTranslation,
  OracleCourseCriterionMigrationRecord,
  OracleCourseMigrationRecord,
  RequirementClassification,
} from "@/types/course";

/**
 * Strongly typed course catalog extracted directly from
 * references/Kaushalya_Prashikshan_Course_Criteria.xlsx.
 */
export const SKILL_TRAINING_COURSE_CATALOG: CourseCatalog = rawCatalog as CourseCatalog;

export const SKILL_TRAINING_COURSES: readonly CourseDefinition[] =
  SKILL_TRAINING_COURSE_CATALOG.courses;

export function getCourseBySlug(slug: string): CourseDefinition | undefined {
  return SKILL_TRAINING_COURSES.find((course) => course.slug === slug);
}

export function getCourseBySrNo(srNo: number): CourseDefinition | undefined {
  return SKILL_TRAINING_COURSES.find((course) => course.srNo === srNo);
}

export function getCourseEnglishTranslation(
  slug: string
): CourseEnglishTranslation | undefined {
  return COURSE_TRANSLATION_BY_SLUG.get(slug);
}

const REQUIREMENT_CLASS_TO_ORACLE: Record<
  RequirementClassification,
  OracleCourseCriterionMigrationRecord["REQUIREMENT_CLASS"]
> = {
  required_aavashyak: "REQUIRED_AAVASHYAK",
  expected_apekshit: "EXPECTED_APEKSHIT",
  desirable_statement: "DESIRABLE_STATEMENT",
};

/**
 * Maps the verified course master data into records suitable for future
 * Oracle Database migration (Phase 4).
 */
export function toOracleCourseMigrationRecords(): {
  courses: OracleCourseMigrationRecord[];
  criteria: OracleCourseCriterionMigrationRecord[];
} {
  const courses: OracleCourseMigrationRecord[] = [];
  const criteria: OracleCourseCriterionMigrationRecord[] = [];

  for (const course of SKILL_TRAINING_COURSES) {
    courses.push({
      COURSE_CODE: course.courseCode,
      PROGRAMME_CODE: course.programmeCode,
      SR_NO: course.srNo,
      SLUG: course.slug,
      COURSE_NAME: course.courseName,
      DURATION_TEXT: course.durationOriginal,
      DURATION_DAYS: course.durationDays,
      SEAT_CAPACITY: course.seatCapacity,
      APPLICATION_LIMIT: course.applicationLimit,
      IS_ACTIVE: 1,
    });

    const translation = COURSE_TRANSLATION_BY_SLUG.get(course.slug);

    for (const criterion of course.criteria) {
      const enEntry = translation?.criteriaEn.find((item) => item.order === criterion.order);
      criteria.push({
        COURSE_CODE: course.courseCode,
        DISPLAY_ORDER: criterion.order,
        ENTRY_TYPE: criterion.entryType === "note" ? "NOTE" : "CRITERION",
        REQUIREMENT_CLASS: REQUIREMENT_CLASS_TO_ORACLE[criterion.requirementClassification],
        MARATHI_KEYWORD: criterion.marathiKeyword,
        CRITERION_TEXT_MR: criterion.textMr,
        CRITERION_TEXT_EN: enEntry?.textEn ?? null,
        EN_REVIEW_STATUS:
          enEntry?.reviewStatus === "approved" ? "APPROVED" : "PENDING_REVIEW",
      });
    }
  }

  return { courses, criteria };
}
