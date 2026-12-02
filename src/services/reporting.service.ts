import "server-only";
import { BackendError } from "@/lib/backend/errors";
import type { IBackendRepositories } from "@/repositories/interfaces";
import type {
  CourseReportingRow,
  ProgrammeReportingSummary,
} from "@/types/backend";

/**
 * Backend reporting & aggregation service reconciling course-wise and
 * programme-wise totals directly against committed application and capacity records.
 */
export class ReportingService {
  private readonly repos: Pick<
    IBackendRepositories,
    "programmes" | "courses" | "applications" | "capacity"
  >;

  constructor(
    repos: Pick<
      IBackendRepositories,
      "programmes" | "courses" | "applications" | "capacity"
    >
  ) {
    this.repos = repos;
  }

  async getProgrammeReportingSummary(
    programmeCode: string
  ): Promise<ProgrammeReportingSummary> {
    const programme = await this.repos.programmes.findByCode(programmeCode);
    if (!programme) {
      throw new BackendError({
        code: "UNKNOWN_PROGRAMME",
        messageEn: `Unknown programme "${programmeCode}".`,
        messageMr: `अज्ञात कार्यक्रम "${programmeCode}".`,
      });
    }

    const [courses, apps, capacities] = await Promise.all([
      this.repos.courses.listByProgramme(programme.programmeCode),
      this.repos.applications.listByProgramme(programme.programmeCode),
      this.repos.capacity.listByProgramme(programme.programmeCode),
    ]);

    const capBySlug = new Map(capacities.map((c) => [c.slug, c]));
    const statusBuckets = new Map<
      string,
      {
        SUBMITTED: number;
        UNDER_REVIEW: number;
        ACCEPTED: number;
        REJECTED: number;
      }
    >();

    for (const app of apps) {
      const bucket = statusBuckets.get(app.courseSlug) ?? {
        SUBMITTED: 0,
        UNDER_REVIEW: 0,
        ACCEPTED: 0,
        REJECTED: 0,
      };
      bucket[app.status] += 1;
      statusBuckets.set(app.courseSlug, bucket);
    }

    const rows: CourseReportingRow[] = [...courses]
      .sort((a, b) => a.srNo - b.srNo)
      .map((course) => {
        const cap = capBySlug.get(course.slug);
        const counts = statusBuckets.get(course.slug) ?? {
          SUBMITTED: 0,
          UNDER_REVIEW: 0,
          ACCEPTED: 0,
          REJECTED: 0,
        };
        const receivedCount = cap?.receivedCount ?? 0;
        const pendingScrutinyCount = counts.SUBMITTED + counts.UNDER_REVIEW;

        return {
          srNo: course.srNo,
          courseCode: course.courseCode,
          programmeCode: course.programmeCode,
          slug: course.slug,
          courseName: course.courseName,
          listedSeatCapacity: course.seatCapacity,
          approvedApplicationLimit:
            cap?.approvedApplicationLimit ?? course.applicationLimit,
          receivedCount,
          submittedCount: counts.SUBMITTED,
          underReviewCount: counts.UNDER_REVIEW,
          acceptedCount: counts.ACCEPTED,
          rejectedCount: counts.REJECTED,
          pendingScrutinyCount,
          isPermanentlyClosed: cap?.isPermanentlyClosed ?? false,
        };
      });

    return {
      programmeCode: programme.programmeCode,
      totalCourses: rows.length,
      totalListedCapacity: rows.reduce((s, r) => s + r.listedSeatCapacity, 0),
      totalApprovedLimit: rows.reduce(
        (s, r) => s + r.approvedApplicationLimit,
        0
      ),
      totalReceivedCount: rows.reduce((s, r) => s + r.receivedCount, 0),
      submittedCount: rows.reduce((s, r) => s + r.submittedCount, 0),
      underReviewCount: rows.reduce((s, r) => s + r.underReviewCount, 0),
      acceptedCount: rows.reduce((s, r) => s + r.acceptedCount, 0),
      rejectedCount: rows.reduce((s, r) => s + r.rejectedCount, 0),
      pendingScrutinyCount: rows.reduce((s, r) => s + r.pendingScrutinyCount, 0),
      courses: rows,
    };
  }
}
