import "server-only";
import { normalizeApplicationReferenceInput } from "@/config/application-status.config";
import { BackendError } from "@/lib/backend/errors";
import type { IBackendRepositories } from "@/repositories/interfaces";
import type {
  ApplicationRecord,
  DepartmentalPolicyConfig,
  PublicApplicationTrackingView,
  TrackingAuthorizationContext,
} from "@/types/backend";
import type { ApplicationProgressMilestone } from "@/types/application-status";

function buildMilestones(app: ApplicationRecord): ApplicationProgressMilestone[] {
  const received: ApplicationProgressMilestone = {
    stageKey: "received",
    titleMr: "अर्ज प्राप्त",
    titleEn: "Application Received",
    state: "completed",
    dateLabelMr: app.submittedAtIso.slice(0, 10),
    dateLabelEn: app.submittedAtIso.slice(0, 10),
  };

  if (app.status === "SUBMITTED") {
    return [
      received,
      {
        stageKey: "verification",
        titleMr: "विभागीय पडताळणी",
        titleEn: "Departmental Scrutiny",
        state: "current",
      },
      {
        stageKey: "decision",
        titleMr: "अंतिम निर्णय",
        titleEn: "Final Decision",
        state: "pending",
      },
    ];
  }

  if (app.status === "UNDER_REVIEW") {
    return [
      received,
      {
        stageKey: "verification",
        titleMr: "विभागीय पडताळणी सुरू",
        titleEn: "Under Departmental Scrutiny",
        state: "current",
      },
      {
        stageKey: "decision",
        titleMr: "अंतिम निर्णय",
        titleEn: "Final Decision",
        state: "pending",
      },
    ];
  }

  if (app.status === "ACCEPTED") {
    return [
      received,
      {
        stageKey: "verification",
        titleMr: "पडताळणी पूर्ण",
        titleEn: "Scrutiny Completed",
        state: "completed",
      },
      {
        stageKey: "decision",
        titleMr: "अर्ज मंजूर",
        titleEn: "Accepted",
        state: "completed",
        dateLabelMr: app.decisionAtIso?.slice(0, 10),
        dateLabelEn: app.decisionAtIso?.slice(0, 10),
      },
    ];
  }

  return [
    received,
    {
      stageKey: "verification",
      titleMr: "पडताळणी पूर्ण",
      titleEn: "Scrutiny Completed",
      state: "completed",
    },
    {
      stageKey: "decision",
      titleMr: "अर्ज नामंजूर",
      titleEn: "Rejected",
      state: "rejected",
      dateLabelMr: app.decisionAtIso?.slice(0, 10),
      dateLabelEn: app.decisionAtIso?.slice(0, 10),
    },
  ];
}

/**
 * Controlled application status tracking service.
 *
 * - Enforces an explicit verification/authorization boundary so production lookup
 *   cannot return records merely because an application reference string is known.
 * - Excludes sensitive PII (Aadhaar, mobile, email, address, uploaded document contents).
 */
export class TrackingService {
  private readonly repos: Pick<IBackendRepositories, "applications" | "courses">;
  private readonly policy: DepartmentalPolicyConfig;

  constructor(
    repos: Pick<IBackendRepositories, "applications" | "courses">,
    policy: DepartmentalPolicyConfig
  ) {
    this.repos = repos;
    this.policy = policy;
  }

  async trackApplication(
    rawReference: string,
    authContext: TrackingAuthorizationContext
  ): Promise<PublicApplicationTrackingView> {
    if (
      this.policy.environment === "production_default" ||
      !authContext.isSyntheticTestContext ||
      authContext.verifiedBy !== "SYNTHETIC_TEST_VERIFIED"
    ) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        messageEn:
          "Applicant identity verification (OTP / approved secondary check) is required before tracking status can be disclosed.",
        messageMr:
          "अर्जाची स्थिती पाहण्यासाठी अधिकृत ओळख पडताळणी (ओटीपी / निश्चित केलेली तपासणी) आवश्यक आहे.",
      });
    }

    const normalized = normalizeApplicationReferenceInput(rawReference);
    if (!normalized || authContext.verifiedReference !== normalized) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        messageEn: "Verification context does not match the requested application reference.",
        messageMr: "पडताळणी तपशील विनंती केलेल्या अर्ज क्रमांकाशी जुळत नाही.",
      });
    }

    const app = await this.repos.applications.findByApplicationNumber(normalized);
    if (!app) {
      throw new BackendError({
        code: "INVALID_APPLICATION_REFERENCE",
        messageEn: `Application reference "${normalized}" was not found.`,
        messageMr: `अर्ज क्रमांक "${normalized}" सापडला नाही.`,
      });
    }

    const course = await this.repos.courses.findBySlug(app.courseSlug);
    if (!course) {
      throw new BackendError({
        code: "REPOSITORY_FAILURE",
        messageEn: "Associated course metadata not found.",
        messageMr: "संबंधित अभ्यासक्रम तपशील सापडला नाही.",
      });
    }

    return {
      isSynthetic: true,
      applicationNumber: app.applicationNumber,
      programmeCode: app.programmeCode,
      courseCode: app.courseCode,
      courseSlug: app.courseSlug,
      courseName: course.courseName,
      applicantDisplayName: app.applicant.fullName,
      receivedAtIso: app.submittedAtIso,
      status: app.status,
      decisionAtIso: app.decisionAtIso,
      rejectionReasonMr: app.status === "REJECTED" ? app.rejectionReasonMr : null,
      rejectionReasonEn: app.status === "REJECTED" ? app.rejectionReasonEn : null,
      statusHistory: buildMilestones(app),
    };
  }
}
