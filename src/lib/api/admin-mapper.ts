import "server-only";
import type {
  ExternalAdminApplicationDetailDto,
  ExternalAdminApplicationSummaryDto,
} from "@/lib/api/admin-api";
import type { ExternalAdminUserDto } from "@/lib/api/auth-api";
import type { CourseDetailViewModel } from "@/types/course";
import type {
  AdminScrutinyRecord,
  DocumentVerificationItem,
  EligibilityVerificationItem,
  SyntheticDecisionHistoryEntry,
} from "@/types/scrutiny";
import type {
  AdminPermission,
  ProposedAdminRoleCode,
  PublicAdminUserProfile,
} from "@/types/security";

export function mapExternalAdminUserToProfile(
  user: ExternalAdminUserDto
): PublicAdminUserProfile {
  return {
    userId: String(user.userId),
    username: user.username,
    displayNameMr: user.displayNameMr,
    displayNameEn: user.displayNameEn,
    status: user.accountStatus,
    departmentCode: user.departmentCode,
    departmentNameMr: "महिला व बाल विकास विभाग",
    departmentNameEn: "Women & Child Development Department",
    allowedProgrammeCodes: user.allowedProgrammeCodes,
    roles: user.roles as readonly ProposedAdminRoleCode[],
    effectivePermissions: user.effectivePermissions as readonly AdminPermission[],
    isSyntheticTestAccount: user.isSynthetic,
  };
}

function formatDateLabel(iso: string, locale: "mr" | "en"): string {
  return new Date(iso).toLocaleString(locale === "mr" ? "mr-IN" : "en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function computeAge(dobIso: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dobIso);
  if (!m) {
    return 0;
  }
  const now = new Date();
  let age = now.getUTCFullYear() - Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (
    now.getUTCMonth() + 1 < mo ||
    (now.getUTCMonth() + 1 === mo && now.getUTCDate() < d)
  ) {
    age -= 1;
  }
  return Math.max(0, age);
}

export function mapExternalSummaryToScrutinyRecord(
  summary: ExternalAdminApplicationSummaryDto,
  courses: readonly CourseDetailViewModel[]
): AdminScrutinyRecord {
  const course =
    courses.find(
      (c) =>
        (summary.courseCode && c.courseCode === summary.courseCode) ||
        c.srNo === summary.courseId
    ) ?? courses[0]!;

  return {
    tracking: {
      isSynthetic: false,
      applicationNumber: summary.applicationNumber,
      syntheticApplicantName: summary.applicantName ?? "—",
      programmeCode: summary.programmeCode,
      courseSlug: course.slug,
      courseCode: summary.courseCode ?? course.courseCode,
      courseName: summary.courseName ?? course.courseName,
      durationMr: course.durationMr,
      durationEn: course.durationEn,
      appliedDateMr: formatDateLabel(summary.submittedAtIso, "mr"),
      appliedDateEn: formatDateLabel(summary.submittedAtIso, "en"),
      appliedDateIso: summary.submittedAtIso.slice(0, 10),
      status: summary.statusCode,
      decisionDateMr: summary.decisionAtIso
        ? formatDateLabel(summary.decisionAtIso, "mr")
        : undefined,
      decisionDateEn: summary.decisionAtIso
        ? formatDateLabel(summary.decisionAtIso, "en")
        : undefined,
      rejectionReasonMr: summary.rejectionReasonMr ?? undefined,
      rejectionReasonEn: summary.rejectionReasonEn ?? undefined,
      history: [],
    },
    courseCapacity: course.seatCapacity,
    courseDurationMr: course.durationMr,
    courseDurationEn: course.durationEn,
    courseEducationStandardLabelMr: course.educationCriterionMr,
    courseEducationStandardLabelEn: course.educationCriterionEn,
    profile: {
      genderMr: "महिला",
      genderEn: "Female",
      dateOfBirthIso: "",
      calculatedAge: 0,
      mobileMasked: "—",
      emailSynthetic: "—",
      highestEducationValue: "",
      highestEducationLabelMr: "—",
      highestEducationLabelEn: "—",
      addressLineMr: "—",
      addressLineEn: "—",
      wardPlaceholderMr: "—",
      wardPlaceholderEn: "—",
      pinCode: "",
      residenceProofTypeValue: "",
      residenceProofLabelMr: "—",
      residenceProofLabelEn: "—",
      declarationAccepted: true,
    },
    eligibilityItems: [],
    documentItems: [],
    decisionHistory: [],
    isModifiedInSession: false,
  };
}

export function mapExternalDetailToScrutinyRecord(
  detail: ExternalAdminApplicationDetailDto,
  courses: readonly CourseDetailViewModel[]
): AdminScrutinyRecord {
  const base = mapExternalSummaryToScrutinyRecord(detail.application, courses);
  const course =
    courses.find((c) => c.slug === base.tracking.courseSlug) ?? courses[0]!;

  const applicant = detail.applicant;
  const eligibilityItems: EligibilityVerificationItem[] =
    detail.eligibilityVerifications.map((ev, index) => {
      const criterionId = ev.itemId;
      const criterion = course.allCriteria.find(
        (c) =>
          criterionId === `${course.courseCode}-crit-${c.order}` ||
          criterionId === `crit-${c.order}` ||
          String(c.order) === criterionId
      );
      return {
        criterionId,
        order: criterion?.order ?? index + 1,
        textMr: criterion?.textMr ?? criterionId,
        textEn: criterion?.textEn ?? criterionId,
        englishReviewStatus: criterion?.englishReviewStatus ?? "pending_review",
        requirementClassification:
          criterion?.requirementClassification ?? "required_aavashyak",
        marathiKeyword: criterion?.marathiKeyword ?? "आवश्यक",
        response: {
          criterionId,
          order: criterion?.order ?? index + 1,
          answer: "yes",
        },
        verificationStatus: ev.verificationStatus,
        remarks: ev.remarks ?? "",
      };
    });

  const documentItems: DocumentVerificationItem[] =
    detail.documentVerifications.map((dv) => {
      const docReqId = dv.itemId;
      const req = course.documentRequirements.find(
        (d) =>
          d.id === docReqId ||
          (docReqId.endsWith("-doc-identity") &&
            d.id === "doc-identity-aadhaar") ||
          (docReqId.endsWith("-doc-residence") &&
            d.id === "doc-residence-smkc")
      );
      const doc = detail.documents.find((d) => d.docRequirementId === docReqId);
      return {
        documentId: docReqId,
        category: req?.category ?? "other",
        requirementStatus: req?.status ?? "proposed_mandatory",
        titleMr: req?.titleMr ?? docReqId,
        titleEn: req?.titleEn ?? docReqId,
        descriptionMr: req?.descriptionMr ?? "",
        descriptionEn: req?.descriptionEn ?? "",
        isApplicable: doc?.isApplicable ?? true,
        downloadUrl: doc
          ? `/api/bff/admin/applications/${encodeURIComponent(detail.application.applicationNumber)}/documents/${doc.appDocumentId}/download`
          : undefined,
        syntheticAttachment: doc
          ? {
              fileName: doc.normalizedFilename,
              sizeBytes: doc.fileSizeBytes,
              mimeType: doc.detectedContentType,
              uploadedAtMr: base.tracking.appliedDateMr,
              uploadedAtEn: base.tracking.appliedDateEn,
              previewSummaryMr: doc.normalizedFilename,
              previewSummaryEn: doc.normalizedFilename,
            }
          : undefined,
        verificationStatus: dv.verificationStatus,
        remarks: dv.remarks ?? "",
      };
    });

  const decisionHistory: SyntheticDecisionHistoryEntry[] =
    detail.statusHistory.map((h, idx) => ({
      id: `hist-${h.historyId ?? idx + 1}`,
      previousStatus: h.previousStatus ?? null,
      newStatus: h.newStatus,
      timestampMr: formatDateLabel(h.occurredAtIso, "mr"),
      timestampEn: formatDateLabel(h.occurredAtIso, "en"),
      officerLabelMr: h.actorId || "अधिकारी",
      officerLabelEn: h.actorId || "Officer",
      actionType:
        h.newStatus === "ACCEPTED"
          ? "ACCEPTED"
          : h.newStatus === "REJECTED"
            ? "REJECTED"
            : h.newStatus === "UNDER_REVIEW"
              ? "START_SCRUTINY"
              : "SUBMITTED",
      actionTitleMr: h.newStatus,
      actionTitleEn: h.newStatus,
      noteMr: h.reasonMr ?? "",
      noteEn: h.reasonEn ?? "",
    }));

  return {
    ...base,
    tracking: {
      ...base.tracking,
      syntheticApplicantName:
        applicant?.fullName ?? base.tracking.syntheticApplicantName,
      claimedCityMr: applicant?.claimedCityCode ?? undefined,
      claimedCityEn: applicant?.claimedCityCode ?? undefined,
    },
    profile: applicant
      ? {
          genderMr: applicant.genderCode,
          genderEn: applicant.genderCode,
          dateOfBirthIso: applicant.dateOfBirthIso,
          calculatedAge: computeAge(applicant.dateOfBirthIso),
          mobileMasked: applicant.mobileNumber,
          emailSynthetic: applicant.emailAddress ?? "—",
          highestEducationValue: applicant.highestEducationCode,
          highestEducationLabelMr: applicant.highestEducationCode,
          highestEducationLabelEn: applicant.highestEducationCode,
          addressLineMr: applicant.addressLine,
          addressLineEn: applicant.addressLine,
          wardPlaceholderMr: applicant.claimedCityCode,
          wardPlaceholderEn: applicant.claimedCityCode,
          pinCode: applicant.pinCode,
          residenceProofTypeValue: applicant.residenceProofType,
          residenceProofLabelMr: applicant.residenceProofType,
          residenceProofLabelEn: applicant.residenceProofType,
          declarationAccepted: true,
        }
      : base.profile,
    eligibilityItems,
    documentItems,
    decisionHistory,
  };
}
