import type {
  ApplicationReferenceConfig,
  ApplicationStatusCode,
  ApplicationStatusConfig,
} from "@/types/application-status";

/**
 * Configurable application reference number structure.
 * Final production numbering format remains pending SMKC departmental sign-off.
 * Production application numbers will be allocated atomically on the server during
 * transaction commit — never generated in browser code or via random timestamps.
 */
export const APPLICATION_REFERENCE_CONFIG: ApplicationReferenceConfig = {
  proposedPattern: "SMKC-{PROGRAMME_CODE}-{YEAR}-{SEQUENCE}",
  exampleProductionPattern: "SMKC-SKILL-2026-000001",
  demoPrefix: "DEMO",
  exampleDemoPattern: "DEMO-SMKC-2026-000001",
  sequenceDigits: 6,
  approvalStatus: "pending_departmental_decision",
};

export function formatProposedProductionExample(
  programmeShortCode: string = "SKILL",
  year: number = 2026,
  sequence: number = 1
): string {
  const padded = String(Math.max(1, sequence)).padStart(
    APPLICATION_REFERENCE_CONFIG.sequenceDigits,
    "0"
  );
  return `SMKC-${programmeShortCode}-${year}-${padded}`;
}

export function formatDemoReferenceNumber(
  year: number = 2026,
  sequence: number = 1
): string {
  const padded = String(Math.max(1, sequence)).padStart(
    APPLICATION_REFERENCE_CONFIG.sequenceDigits,
    "0"
  );
  return `${APPLICATION_REFERENCE_CONFIG.demoPrefix}-SMKC-${year}-${padded}`;
}

export function normalizeApplicationReferenceInput(raw: string): string {
  return raw.trim().toUpperCase();
}

export function isValidDemoReferenceSyntax(raw: string): boolean {
  return /^DEMO-SMKC-\d{4}-\d{6}$/.test(normalizeApplicationReferenceInput(raw));
}

/**
 * Mandatory rejection reason invariant (BR-08) retained for Phase 2/3 administrative scrutiny.
 */
export const MANDATORY_REJECTION_REASON_POLICY = {
  requiresNonEmptyReasonOnReject: true,
  doesRejectedReopenCapacity: false,
} as const;

export const APPLICATION_STATUS_CODES: readonly ApplicationStatusCode[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ACCEPTED",
  "REJECTED",
] as const;

export const APPLICATION_STATUS_MASTER: Record<
  ApplicationStatusCode,
  ApplicationStatusConfig
> = {
  SUBMITTED: {
    code: "SUBMITTED",
    labelMr: "अर्ज प्राप्त",
    labelEn: "Submitted",
    descriptionMr:
      "अर्ज नोंदवला गेला असून संबंधित विभागाकडून प्राथमिक पडताळणीच्या प्रतीक्षेत आहे.",
    descriptionEn:
      "Application received and awaiting initial scrutiny by the municipal department.",
    statusVariant: "info",
    iconSymbol: "●",
  },
  UNDER_REVIEW: {
    code: "UNDER_REVIEW",
    labelMr: "अर्जाची पडताळणी सुरू",
    labelEn: "Under Review",
    descriptionMr:
      "नियुक्त अधिकाऱ्यांकडून पात्रता व कागदपत्रांची तपासणी प्रक्रिया सुरू आहे.",
    descriptionEn:
      "Eligibility criteria and submitted document records are currently under departmental review.",
    statusVariant: "pending",
    iconSymbol: "◔",
  },
  ACCEPTED: {
    code: "ACCEPTED",
    labelMr: "अर्ज मंजूर",
    labelEn: "Accepted",
    descriptionMr:
      "अर्जाची पडताळणी पूर्ण होऊन संबंधित विभागाकडून पात्र म्हणून मान्यता देण्यात आली आहे.",
    descriptionEn:
      "Application scrutinized and marked accepted subject to departmental programme norms.",
    statusVariant: "open",
    iconSymbol: "✓",
  },
  REJECTED: {
    code: "REJECTED",
    labelMr: "अर्ज नामंजूर",
    labelEn: "Rejected",
    descriptionMr:
      "नोंदवलेल्या कारणासह अर्ज नामंजूर करण्यात आला आहे (नाकारलेल्या अर्जांमुळे क्षमता पुन्हा उघडली जात नाही).",
    descriptionEn:
      "Application rejected with recorded departmental reason (rejected records do not reopen course capacity).",
    statusVariant: "closed",
    iconSymbol: "✕",
  },
};

export function getApplicationStatusConfig(
  code: ApplicationStatusCode
): ApplicationStatusConfig {
  return APPLICATION_STATUS_MASTER[code];
}
