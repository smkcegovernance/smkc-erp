import type {
  VerificationStatusCode,
  VerificationStatusConfig,
} from "@/types/scrutiny";

export const VERIFICATION_STATUS_CODES: readonly VerificationStatusCode[] = [
  "PENDING",
  "VERIFIED",
  "DISCREPANCY",
  "NOT_APPLICABLE",
] as const;

export const VERIFICATION_STATUS_MASTER: Record<
  VerificationStatusCode,
  VerificationStatusConfig
> = {
  PENDING: {
    code: "PENDING",
    labelMr: "तपासणी प्रलंबित",
    labelEn: "Pending",
    descriptionMr: "अधिकृत पडताळणीसाठी अद्याप बाकी आहे.",
    descriptionEn: "Verification check has not yet been completed.",
    badgeVariant: "pending",
    symbol: "◔",
  },
  VERIFIED: {
    code: "VERIFIED",
    labelMr: "पडताळलेले / योग्य",
    labelEn: "Verified",
    descriptionMr: "नमुना अर्जाचा तपशील व कागदपत्रे सुसंगत आहेत.",
    descriptionEn: "Demonstration item checked and marked consistent.",
    badgeVariant: "open",
    symbol: "✓",
  },
  DISCREPANCY: {
    code: "DISCREPANCY",
    labelMr: "तफावत / त्रुटी",
    labelEn: "Discrepancy",
    descriptionMr: "पात्रता किंवा दस्तऐवजात तफावत / अस्पष्टता नोंदवली आहे.",
    descriptionEn: "Issue, mismatch, or illegibility noted during review.",
    badgeVariant: "closed",
    symbol: "!",
  },
  NOT_APPLICABLE: {
    code: "NOT_APPLICABLE",
    labelMr: "लागू नाही",
    labelEn: "Not Applicable",
    descriptionMr: "हा ऐच्छिक किंवा अटीसापेक्ष घटक या अर्जास लागू नाही.",
    descriptionEn: "Optional or conditional item is not applicable here.",
    badgeVariant: "info",
    symbol: "—",
  },
};

export function getVerificationStatusConfig(
  code: VerificationStatusCode
): VerificationStatusConfig {
  return VERIFICATION_STATUS_MASTER[code];
}
