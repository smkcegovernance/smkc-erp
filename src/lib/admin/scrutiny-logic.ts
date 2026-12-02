import type { ApplicationProgressMilestone, ApplicationTrackingRecord } from "@/types/application-status";
import type { EligibilityQuestionItem } from "@/types/application-form";
import type {
  CourseDetailViewModel,
  DocumentRequirementStatus,
  RequirementClassification,
} from "@/types/course";
import type {
  AdminScrutinyRecord,
  DocumentVerificationItem,
  EligibilityVerificationItem,
  ScrutinySummaryCounts,
  SyntheticDecisionHistoryEntry,
  SyntheticScrutinySeedFixture,
  VerificationStatusCode,
} from "@/types/scrutiny";

export const MAX_VERIFICATION_REMARK_LENGTH = 300;

/**
 * Restricts NOT_APPLICABLE solely to criteria classifications where applicability permits it.
 * Criteria marked आवश्यक remain PENDING / VERIFIED / DISCREPANCY only.
 */
export function getAllowedCriterionVerificationStatuses(
  classification: RequirementClassification
): readonly VerificationStatusCode[] {
  if (classification === "required_aavashyak") {
    return ["PENDING", "VERIFIED", "DISCREPANCY"];
  }
  return ["PENDING", "VERIFIED", "DISCREPANCY", "NOT_APPLICABLE"];
}

/**
 * Restricts NOT_APPLICABLE strictly to optional or conditional documents.
 * Proposed mandatory documents do not permit bypassing via NOT_APPLICABLE.
 */
export function getAllowedDocumentVerificationStatuses(
  requirementStatus: DocumentRequirementStatus
): readonly VerificationStatusCode[] {
  if (requirementStatus === "proposed_mandatory") {
    return ["PENDING", "VERIFIED", "DISCREPANCY"];
  }
  return ["PENDING", "VERIFIED", "DISCREPANCY", "NOT_APPLICABLE"];
}

export function isScrutinyTransitionAllowed(
  fromStatus: ApplicationTrackingRecord["status"],
  action: "START_SCRUTINY" | "ACCEPT" | "REJECT"
): boolean {
  if (fromStatus === "ACCEPTED" || fromStatus === "REJECTED") {
    return false;
  }

  switch (action) {
    case "START_SCRUTINY":
      return fromStatus === "SUBMITTED";
    case "ACCEPT":
    case "REJECT":
      return fromStatus === "UNDER_REVIEW";
  }
}

export function validateRejectionReason(reason: string): {
  isValid: boolean;
  trimmed: string;
} {
  const trimmed = reason.trim();
  return {
    isValid: trimmed.length > 0,
    trimmed,
  };
}

export function buildAdminScrutinyRecord(
  tracking: ApplicationTrackingRecord,
  course: CourseDetailViewModel,
  eligibilityQuestions: readonly EligibilityQuestionItem[],
  seed: SyntheticScrutinySeedFixture
): AdminScrutinyRecord {
  const responseByCriterionId = new Map(
    seed.criterionResponses.map((r) => [r.criterionId, r])
  );

  const eligibilityItems: EligibilityVerificationItem[] = eligibilityQuestions.map(
    (q) => {
      const response = responseByCriterionId.get(q.criterionId) ?? {
        criterionId: q.criterionId,
        order: q.order,
        answer: q.responseType === "acknowledgement" ? "acknowledged" : "yes",
      };

      const requestedStatus =
        seed.initialEligibilityStatusById[q.criterionId] ?? "PENDING";
      const allowed = getAllowedCriterionVerificationStatuses(
        q.requirementClassification
      );
      const verificationStatus: VerificationStatusCode = allowed.includes(
        requestedStatus
      )
        ? requestedStatus
        : "PENDING";

      return {
        criterionId: q.criterionId,
        order: q.order,
        textMr: q.textMr,
        textEn: q.textEn,
        englishReviewStatus: q.englishReviewStatus,
        requirementClassification: q.requirementClassification,
        marathiKeyword: q.marathiKeyword,
        response,
        verificationStatus,
        remarks: seed.initialEligibilityRemarksById[q.criterionId] ?? "",
      };
    }
  );

  const documentItems: DocumentVerificationItem[] = course.documentRequirements.map(
    (doc) => {
      const attachment = seed.attachedDocumentsById[doc.id];
      const requestedStatus =
        seed.initialDocumentStatusById[doc.id] ?? "PENDING";
      const allowed = getAllowedDocumentVerificationStatuses(doc.status);
      const verificationStatus: VerificationStatusCode = allowed.includes(
        requestedStatus
      )
        ? requestedStatus
        : "PENDING";

      const isApplicable =
        doc.status === "proposed_mandatory" ||
        doc.status === "pending_confirmation" ||
        Boolean(attachment);

      return {
        documentId: doc.id,
        category: doc.category,
        requirementStatus: doc.status,
        titleMr: doc.titleMr,
        titleEn: doc.titleEn,
        descriptionMr: doc.descriptionMr,
        descriptionEn: doc.descriptionEn,
        alternativesMr: doc.alternativesMr,
        alternativesEn: doc.alternativesEn,
        isApplicable,
        syntheticAttachment: attachment,
        verificationStatus,
        remarks: seed.initialDocumentRemarksById[doc.id] ?? "",
      };
    }
  );

  const drivingNote = course.specialNotes[0];

  return {
    tracking,
    courseCapacity: course.seatCapacity,
    courseDurationMr: course.durationMr,
    courseDurationEn: course.durationEn,
    courseEducationStandardLabelMr: course.educationCriterionMr,
    courseEducationStandardLabelEn: course.educationCriterionEn,
    drivingLegalNoteMr: drivingNote?.textMr,
    drivingLegalNoteEn: drivingNote?.textEn,
    profile: seed.profile,
    eligibilityItems,
    documentItems,
    decisionHistory: [...seed.initialDecisionHistory],
    isModifiedInSession: false,
  };
}

export function computeScrutinySummary(
  record: AdminScrutinyRecord
): ScrutinySummaryCounts {
  let verifiedCriteria = 0;
  let pendingCriteria = 0;
  let discrepancyCriteria = 0;
  let notApplicableCriteria = 0;
  let remarksCount = 0;

  for (const item of record.eligibilityItems) {
    if (item.remarks.trim().length > 0) remarksCount += 1;
    switch (item.verificationStatus) {
      case "VERIFIED":
        verifiedCriteria += 1;
        break;
      case "PENDING":
        pendingCriteria += 1;
        break;
      case "DISCREPANCY":
        discrepancyCriteria += 1;
        break;
      case "NOT_APPLICABLE":
        notApplicableCriteria += 1;
        break;
    }
  }

  let verifiedDocuments = 0;
  let pendingDocuments = 0;
  let discrepancyDocuments = 0;
  let notApplicableDocuments = 0;

  for (const doc of record.documentItems) {
    if (doc.remarks.trim().length > 0) remarksCount += 1;
    switch (doc.verificationStatus) {
      case "VERIFIED":
        verifiedDocuments += 1;
        break;
      case "PENDING":
        pendingDocuments += 1;
        break;
      case "DISCREPANCY":
        discrepancyDocuments += 1;
        break;
      case "NOT_APPLICABLE":
        notApplicableDocuments += 1;
        break;
    }
  }

  const totalApplicableCriteria =
    record.eligibilityItems.length - notApplicableCriteria;
  const applicableDocuments =
    record.documentItems.length - notApplicableDocuments;

  return {
    totalApplicableCriteria,
    verifiedCriteria,
    pendingCriteria,
    discrepancyCriteria,
    notApplicableCriteria,
    applicableDocuments,
    verifiedDocuments,
    pendingDocuments,
    discrepancyDocuments,
    notApplicableDocuments,
    remarksCount,
    declarationAccepted: record.profile.declarationAccepted,
    outstandingCount:
      pendingCriteria +
      discrepancyCriteria +
      pendingDocuments +
      discrepancyDocuments,
  };
}

export function updateCriterionVerification(
  record: AdminScrutinyRecord,
  criterionId: string,
  nextStatus: VerificationStatusCode,
  nextRemarks: string
): AdminScrutinyRecord {
  if (
    record.tracking.status === "ACCEPTED" ||
    record.tracking.status === "REJECTED"
  ) {
    return record;
  }

  const boundedRemarks = nextRemarks.slice(0, MAX_VERIFICATION_REMARK_LENGTH);

  return {
    ...record,
    isModifiedInSession: true,
    eligibilityItems: record.eligibilityItems.map((item) => {
      if (item.criterionId !== criterionId) return item;
      const allowed = getAllowedCriterionVerificationStatuses(
        item.requirementClassification
      );
      return {
        ...item,
        verificationStatus: allowed.includes(nextStatus)
          ? nextStatus
          : item.verificationStatus,
        remarks: boundedRemarks,
      };
    }),
  };
}

export function updateDocumentVerification(
  record: AdminScrutinyRecord,
  documentId: string,
  nextStatus: VerificationStatusCode,
  nextRemarks: string
): AdminScrutinyRecord {
  if (
    record.tracking.status === "ACCEPTED" ||
    record.tracking.status === "REJECTED"
  ) {
    return record;
  }

  const boundedRemarks = nextRemarks.slice(0, MAX_VERIFICATION_REMARK_LENGTH);

  return {
    ...record,
    isModifiedInSession: true,
    documentItems: record.documentItems.map((doc) => {
      if (doc.documentId !== documentId) return doc;
      const allowed = getAllowedDocumentVerificationStatuses(
        doc.requirementStatus
      );
      return {
        ...doc,
        verificationStatus: allowed.includes(nextStatus)
          ? nextStatus
          : doc.verificationStatus,
        remarks: boundedRemarks,
      };
    }),
  };
}

function summarizeRemarksForHistory(
  record: AdminScrutinyRecord
): string | undefined {
  const parts: string[] = [];
  for (const item of record.eligibilityItems) {
    const trimmed = item.remarks.trim();
    if (trimmed) {
      parts.push(`${item.criterionId}: ${trimmed}`);
    }
  }
  for (const doc of record.documentItems) {
    const trimmed = doc.remarks.trim();
    if (trimmed) {
      parts.push(`${doc.documentId}: ${trimmed}`);
    }
  }
  return parts.length > 0 ? parts.slice(0, 4).join(" | ") : undefined;
}

export function applyStartScrutinyDecision(
  record: AdminScrutinyRecord
): AdminScrutinyRecord {
  if (!isScrutinyTransitionAllowed(record.tracking.status, "START_SCRUTINY")) {
    return record;
  }

  const previousStatus = record.tracking.status;
  const newStatus = "UNDER_REVIEW" as const;

  const updatedHistoryMilestones: readonly ApplicationProgressMilestone[] =
    record.tracking.history.map((m) =>
      m.stageKey === "verification"
        ? {
            ...m,
            state: "current",
            dateLabelMr: "सत्र प्रात्यक्षिक (सुरू)",
            dateLabelEn: "Session Demo (Started)",
            noteMr: "प्रात्यक्षिक छाननी प्रक्रिया सुरू करण्यात आली.",
            noteEn: "Synthetic scrutiny started in preview session.",
          }
        : m
    );

  const historyEntry: SyntheticDecisionHistoryEntry = {
    id: `hist-${record.tracking.applicationNumber}-${record.decisionHistory.length + 1}`,
    previousStatus,
    newStatus,
    timestampMr: "तात्पुरती प्रात्यक्षिक नोंद (सध्याचे सत्र)",
    timestampEn: "Synthetic Session Action (In-Memory Demo)",
    officerLabelMr: "प्रात्यक्षिक छाननी अधिकारी (UI Demo)",
    officerLabelEn: "Preview Scrutiny Officer (UI Demo)",
    actionType: "START_SCRUTINY",
    actionTitleMr: "अर्जाची छाननी सुरू केली",
    actionTitleEn: "Scrutiny Started (Submitted → Under Review)",
    noteMr: "अर्ज प्राथमिक पडताळणी टप्प्यावर आणला आहे.",
    noteEn: "Moved application from Submitted to Under Review in temporary demo state.",
  };

  return {
    ...record,
    isModifiedInSession: true,
    tracking: {
      ...record.tracking,
      status: newStatus,
      history: updatedHistoryMilestones,
    },
    decisionHistory: [...record.decisionHistory, historyEntry],
  };
}

export function applyAcceptApplicationDecision(
  record: AdminScrutinyRecord
): AdminScrutinyRecord {
  if (!isScrutinyTransitionAllowed(record.tracking.status, "ACCEPT")) {
    return record;
  }

  const summary = computeScrutinySummary(record);
  const previousStatus = record.tracking.status;
  const newStatus = "ACCEPTED" as const;

  const updatedHistoryMilestones: readonly ApplicationProgressMilestone[] =
    record.tracking.history.map((m) => {
      if (m.stageKey === "verification") {
        return {
          ...m,
          state: "completed",
          dateLabelMr: "सत्र प्रात्यक्षिक (पूर्ण)",
          dateLabelEn: "Session Demo (Completed)",
        };
      }
      if (m.stageKey === "decision") {
        return {
          ...m,
          state: "completed",
          dateLabelMr: "तात्पुरता निर्णय (सत्र प्रात्यक्षिक)",
          dateLabelEn: "Session Demo Decision",
          noteMr: "प्रात्यक्षिक सत्रात अर्ज मंजूर म्हणून नोंदविला.",
          noteEn: "Marked Accepted in temporary demonstration session.",
        };
      }
      return m;
    });

  const outstandingWarningMr =
    summary.outstandingCount > 0
      ? ` (प्रलंबित/तफावत घटक: ${summary.outstandingCount} — केवळ नमुना प्रात्यक्षिक)`
      : "";
  const outstandingWarningEn =
    summary.outstandingCount > 0
      ? ` (Note: ${summary.outstandingCount} verification items remained pending/discrepancy — provisional demo override)`
      : "";

  const historyEntry: SyntheticDecisionHistoryEntry = {
    id: `hist-${record.tracking.applicationNumber}-${record.decisionHistory.length + 1}`,
    previousStatus,
    newStatus,
    timestampMr: "तात्पुरती प्रात्यक्षिक नोंद (सध्याचे सत्र)",
    timestampEn: "Synthetic Session Action (In-Memory Demo)",
    officerLabelMr: "प्रात्यक्षिक छाननी अधिकारी (UI Demo)",
    officerLabelEn: "Preview Scrutiny Officer (UI Demo)",
    actionType: "ACCEPTED",
    actionTitleMr: "प्रात्यक्षिक मंजुरी नोंदविली",
    actionTitleEn: "Mock Acceptance Confirmed (Under Review → Accepted)",
    noteMr: `केवळ UI प्रात्यक्षिकासाठी अंतिम मंजुरी नोंदवली आहे.${outstandingWarningMr}`,
    noteEn: `Accepted strictly within in-memory demonstration state.${outstandingWarningEn}`,
    verificationRemarksSummary: summarizeRemarksForHistory(record),
  };

  return {
    ...record,
    isModifiedInSession: true,
    tracking: {
      ...record.tracking,
      status: newStatus,
      decisionDateMr: "तात्पुरती सत्र तारीख (नमुना)",
      decisionDateEn: "Current Demo Session",
      history: updatedHistoryMilestones,
    },
    decisionHistory: [...record.decisionHistory, historyEntry],
  };
}

export function applyRejectApplicationDecision(
  record: AdminScrutinyRecord,
  rawReason: string
): AdminScrutinyRecord {
  if (!isScrutinyTransitionAllowed(record.tracking.status, "REJECT")) {
    return record;
  }

  const validation = validateRejectionReason(rawReason);
  if (!validation.isValid) {
    return record;
  }

  const previousStatus = record.tracking.status;
  const newStatus = "REJECTED" as const;

  const updatedHistoryMilestones: readonly ApplicationProgressMilestone[] =
    record.tracking.history.map((m) => {
      if (m.stageKey === "verification") {
        return {
          ...m,
          state: "completed",
          dateLabelMr: "सत्र प्रात्यक्षिक (पूर्ण)",
          dateLabelEn: "Session Demo (Completed)",
        };
      }
      if (m.stageKey === "decision") {
        return {
          ...m,
          state: "rejected",
          dateLabelMr: "तात्पुरता निर्णय (सत्र प्रात्यक्षिक)",
          dateLabelEn: "Session Demo Decision",
          noteMr: "प्रात्यक्षिक सत्रात कारणासह नामंजूर केले.",
          noteEn: "Rejected with recorded mandatory reason in demo session.",
        };
      }
      return m;
    });

  const historyEntry: SyntheticDecisionHistoryEntry = {
    id: `hist-${record.tracking.applicationNumber}-${record.decisionHistory.length + 1}`,
    previousStatus,
    newStatus,
    timestampMr: "तात्पुरती प्रात्यक्षिक नोंद (सध्याचे सत्र)",
    timestampEn: "Synthetic Session Action (In-Memory Demo)",
    officerLabelMr: "प्रात्यक्षिक छाननी अधिकारी (UI Demo)",
    officerLabelEn: "Preview Scrutiny Officer (UI Demo)",
    actionType: "REJECTED",
    actionTitleMr: "कारणासह नामंजुरी नोंदविली",
    actionTitleEn: "Mock Rejection Confirmed (Under Review → Rejected)",
    noteMr:
      "अर्ज नामंजूर केला आहे (नाकारलेल्या अर्जामुळे अभ्यासक्रमाची क्षमता किंवा एकूण प्राप्त अर्ज संख्या बदलत नाही).",
    noteEn:
      "Application rejected with mandatory reason (capacity limits are never reopened and received application counts remain unchanged).",
    verificationRemarksSummary: summarizeRemarksForHistory(record),
    rejectionReasonMr: validation.trimmed,
    rejectionReasonEn: validation.trimmed,
  };

  return {
    ...record,
    isModifiedInSession: true,
    tracking: {
      ...record.tracking,
      status: newStatus,
      decisionDateMr: "तात्पुरती सत्र तारीख (नमुना)",
      decisionDateEn: "Current Demo Session",
      rejectionReasonMr: validation.trimmed,
      rejectionReasonEn: validation.trimmed,
      history: updatedHistoryMilestones,
    },
    decisionHistory: [...record.decisionHistory, historyEntry],
  };
}
