import "server-only";
import { BackendError } from "@/lib/backend/errors";
import type { IBackendRepositories } from "@/repositories/interfaces";
import type {
  CourseCapacityState,
  DepartmentalPolicyConfig,
} from "@/types/backend";
import type {
  CourseCriterionDetail,
  CourseDetailViewModel,
  PreliminaryDocumentItem,
} from "@/types/course";

export class CourseService {
  private readonly repos: Pick<
    IBackendRepositories,
    "programmes" | "courses" | "capacity"
  >;
  private readonly policy: DepartmentalPolicyConfig;

  constructor(
    repos: Pick<IBackendRepositories, "programmes" | "courses" | "capacity">,
    policy: DepartmentalPolicyConfig
  ) {
    this.repos = repos;
    this.policy = policy;
  }

  async listCoursesByProgramme(
    programmeCode: string
  ): Promise<readonly CourseDetailViewModel[]> {
    const programme = await this.repos.programmes.findByCode(programmeCode);
    if (!programme) {
      throw new BackendError({
        code: "UNKNOWN_PROGRAMME",
        messageEn: `Unknown programme "${programmeCode}".`,
        messageMr: `अज्ञात कार्यक्रम "${programmeCode}".`,
      });
    }
    return this.repos.courses.listByProgramme(programme.programmeCode);
  }

  async resolveCourse(identifier: string): Promise<CourseDetailViewModel> {
    const trimmed = identifier.trim();
    if (!trimmed) {
      throw new BackendError({
        code: "UNKNOWN_COURSE",
        messageEn: "Course identifier is required.",
        messageMr: "अभ्यासक्रमाचा ओळख क्रमांक आवश्यक आहे.",
      });
    }

    const bySlug = await this.repos.courses.findBySlug(trimmed);
    if (bySlug) return bySlug;

    const byCode = await this.repos.courses.findByCode(trimmed);
    if (byCode) return byCode;

    throw new BackendError({
      code: "UNKNOWN_COURSE",
      messageEn: `Unknown course "${trimmed}".`,
      messageMr: `अज्ञात अभ्यासक्रम "${trimmed}".`,
    });
  }

  async validateProgrammeCourseAssociation(
    programmeCode: string,
    courseIdentifier: string
  ): Promise<CourseDetailViewModel> {
    const programme = await this.repos.programmes.findByCode(programmeCode.trim());
    if (!programme) {
      throw new BackendError({
        code: "UNKNOWN_PROGRAMME",
        messageEn: `Unknown programme "${programmeCode}".`,
        messageMr: `अज्ञात कार्यक्रम "${programmeCode}".`,
      });
    }

    const course = await this.resolveCourse(courseIdentifier);
    if (course.programmeCode !== programme.programmeCode) {
      throw new BackendError({
        code: "PROGRAMME_COURSE_MISMATCH",
        messageEn: `Course "${course.slug}" does not belong to programme "${programme.programmeCode}".`,
        messageMr: `अभ्यासक्रम "${course.slug}" हा "${programme.programmeCode}" कार्यक्रमाशी संबंधित नाही.`,
      });
    }

    return course;
  }

  async getCourseCriteria(
    courseIdentifier: string
  ): Promise<readonly CourseCriterionDetail[]> {
    const course = await this.resolveCourse(courseIdentifier);
    return course.allCriteria;
  }

  async getCourseDocumentRequirements(
    courseIdentifier: string
  ): Promise<readonly PreliminaryDocumentItem[]> {
    const course = await this.resolveCourse(courseIdentifier);
    return course.documentRequirements;
  }

  async getCourseCapacity(courseSlug: string): Promise<CourseCapacityState> {
    const course = await this.resolveCourse(courseSlug);
    const cap = await this.repos.capacity.getByCourseSlug(course.slug);
    if (!cap) {
      throw new BackendError({
        code: "REPOSITORY_FAILURE",
        messageEn: `Missing capacity state for course "${course.slug}".`,
        messageMr: `अभ्यासक्रम "${course.slug}" ची क्षमता स्थिती उपलब्ध नाही.`,
      });
    }
    return cap;
  }

  async getRegistrationStatus(courseSlug: string): Promise<{
    courseSlug: string;
    isOpen: boolean;
    reasonCode: "NOT_YET_OPEN" | "CAPACITY_EXHAUSTED" | "OPEN_SYNTHETIC_TEST";
  }> {
    const cap = await this.getCourseCapacity(courseSlug);
    if (
      !this.policy.registrationEnabled ||
      !this.policy.rules.registrationSchedule.value.isOpen
    ) {
      return {
        courseSlug: cap.slug,
        isOpen: false,
        reasonCode: "NOT_YET_OPEN",
      };
    }

    if (
      cap.isPermanentlyClosed ||
      cap.receivedCount >= cap.approvedApplicationLimit
    ) {
      return {
        courseSlug: cap.slug,
        isOpen: false,
        reasonCode: "CAPACITY_EXHAUSTED",
      };
    }

    return {
      courseSlug: cap.slug,
      isOpen: true,
      reasonCode: "OPEN_SYNTHETIC_TEST",
    };
  }
}
