import "server-only";
import { normalizeApplicationReferenceInput } from "@/config/application-status.config";
import { BackendError } from "@/lib/backend/errors";
import type { IBackendRepositories } from "@/repositories/interfaces";
import type { PublicApplicationAcknowledgement } from "@/types/backend";

/**
 * Generates synthetic/demonstration acknowledgement views strictly from committed
 * application records, guaranteeing exact programme, course, and reference consistency
 * without exposing sensitive applicant PII.
 */
export class AcknowledgementService {
  private readonly repos: Pick<
    IBackendRepositories,
    "applications" | "programmes" | "courses"
  >;

  constructor(
    repos: Pick<IBackendRepositories, "applications" | "programmes" | "courses">
  ) {
    this.repos = repos;
  }

  async getAcknowledgementByReference(
    applicationNumber: string
  ): Promise<PublicApplicationAcknowledgement> {
    const normalized = normalizeApplicationReferenceInput(applicationNumber);
    if (!normalized) {
      throw new BackendError({
        code: "INVALID_APPLICATION_REFERENCE",
        messageEn: "Application reference number is required.",
        messageMr: "अर्ज संदर्भ क्रमांक आवश्यक आहे.",
      });
    }

    const app = await this.repos.applications.findByApplicationNumber(normalized);
    if (!app) {
      throw new BackendError({
        code: "INVALID_APPLICATION_REFERENCE",
        messageEn: `No committed application found for reference "${normalized}".`,
        messageMr: `अर्ज क्रमांक "${normalized}" साठी कोणतीही नोंद आढळली नाही.`,
      });
    }

    const programme = await this.repos.programmes.findByCode(app.programmeCode);
    const course = await this.repos.courses.findBySlug(app.courseSlug);

    if (!programme || !course || course.courseCode !== app.courseCode) {
      throw new BackendError({
        code: "REPOSITORY_FAILURE",
        messageEn: "Committed application programme or course metadata could not be resolved.",
        messageMr: "अर्जाशी संबंधित कार्यक्रम किंवा अभ्यासक्रम तपशील उपलब्ध नाही.",
      });
    }

    return {
      isDemonstration: true,
      watermarkMr: "प्रायोगिक / नमुना पोचपावती",
      watermarkEn: "DEMONSTRATION / SYNTHETIC ACKNOWLEDGEMENT",
      applicationNumber: app.applicationNumber,
      programmeCode: programme.programmeCode,
      programmeNameMr: programme.nameMr,
      programmeNameEn: programme.nameEn,
      courseCode: course.courseCode,
      courseSlug: course.slug,
      courseName: course.courseName,
      applicantDisplayName: app.applicant.fullName,
      submittedAtIso: app.submittedAtIso,
      status: app.status,
      trackingInstructionsMr:
        "अर्जाची स्थिती तपासण्यासाठी हा नमुना अर्ज क्रमांक सुरक्षित ठेवा.",
      trackingInstructionsEn:
        "Retain this synthetic reference number for demonstration tracking checks.",
    };
  }
}
