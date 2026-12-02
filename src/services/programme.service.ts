import "server-only";
import { BackendError } from "@/lib/backend/errors";
import type { IBackendRepositories } from "@/repositories/interfaces";
import type {
  DepartmentalPolicyConfig,
  ProgrammeRegistrationSummary,
} from "@/types/backend";
import type { CourseDetailViewModel } from "@/types/course";
import type { ProgrammeDefinition } from "@/types/programme";

export class ProgrammeService {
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

  async listProgrammes(): Promise<readonly ProgrammeDefinition[]> {
    return this.repos.programmes.listProgrammes();
  }

  async resolveProgramme(programmeIdentifier: string): Promise<ProgrammeDefinition> {
    const trimmed = programmeIdentifier.trim();
    if (!trimmed) {
      throw new BackendError({
        code: "UNKNOWN_PROGRAMME",
        messageEn: "Programme identifier is required.",
        messageMr: "कार्यक्रमाचा ओळख क्रमांक आवश्यक आहे.",
      });
    }

    const byCode = await this.repos.programmes.findByCode(trimmed);
    if (byCode) return byCode;

    const bySlug = await this.repos.programmes.findBySlug(trimmed);
    if (bySlug) return bySlug;

    throw new BackendError({
      code: "UNKNOWN_PROGRAMME",
      messageEn: `Unknown programme "${trimmed}".`,
      messageMr: `अज्ञात कार्यक्रम "${trimmed}".`,
    });
  }

  async getProgrammeCourses(
    programmeCode: string
  ): Promise<readonly CourseDetailViewModel[]> {
    await this.resolveProgramme(programmeCode);
    return this.repos.courses.listByProgramme(programmeCode);
  }

  async getProgrammeSummary(
    programmeCode: string
  ): Promise<ProgrammeRegistrationSummary> {
    const programme = await this.resolveProgramme(programmeCode);
    const courses = await this.repos.courses.listByProgramme(
      programme.programmeCode
    );
    const totalListedSeatCapacity = courses.reduce(
      (sum, c) => sum + c.seatCapacity,
      0
    );

    const registrationOpen =
      this.policy.registrationEnabled &&
      this.policy.rules.registrationSchedule.value.isOpen;

    return {
      programme,
      courseCount: courses.length,
      totalListedSeatCapacity,
      registrationOpen,
      registrationStatus: registrationOpen ? "OPEN_SYNTHETIC_TEST" : "NOT_YET_OPEN",
    };
  }
}
