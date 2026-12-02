import "server-only";
import type { DepartmentalPolicyConfig } from "@/types/backend";

/**
 * Production default policy configuration.
 *
 * All unresolved items in docs/12-pending-decisions.md remain explicitly marked
 * as pending and disabled (fail-closed) until SMKC issues formal departmental sign-off.
 */
export const PRODUCTION_DEFAULT_POLICY: DepartmentalPolicyConfig = {
  policyId: "smkc-production-default-locked",
  isOfficialSmkcPolicy: false,
  environment: "production_default",
  registrationEnabled: false,
  publicSubmissionEnabled: false,
  adminDecisionsEnabled: false,
  allowSyntheticCapacitySimulation: false,
  trackingRequiresVerifiedIdentity: true,
  applicationLimitSource: "pending_departmental_decision",
  referenceNumberMode: "pending_departmental_decision",
  rules: {
    coursesPerApplicant: {
      key: "coursesPerApplicant",
      classification: "pending_departmental_decision",
      pendingDecisionId: "PD-01",
      value: "unconfigured",
      note: "Single vs multiple courses per applicant remains pending departmental decision.",
    },
    duplicateApplicationRule: {
      key: "duplicateApplicationRule",
      classification: "pending_departmental_decision",
      pendingDecisionId: "PD-02",
      value: "pending",
      note: "Duplicate applicant detection criteria remain pending departmental decision.",
    },
    ageLimits: {
      key: "ageLimits",
      classification: "pending_departmental_decision",
      pendingDecisionId: "PD-03",
      value: "none_enforced",
      note: "Age is computed for display only; zero unapproved cutoffs are enforced.",
    },
    identityVerificationMethod: {
      key: "identityVerificationMethod",
      classification: "pending_departmental_decision",
      pendingDecisionId: "PD-06",
      value: "otp_pending",
      note: "Citizen OTP or secondary tracking verification remains pending confirmation.",
    },
    aadhaarRequirement: {
      key: "aadhaarRequirement",
      classification: "pending_departmental_decision",
      pendingDecisionId: "PD-04",
      value: "not_collected",
      note: "Aadhaar collection and alternatives remain pending legal/departmental sign-off.",
    },
    higherQualificationSubstitution: {
      key: "higherQualificationSubstitution",
      classification: "pending_departmental_decision",
      pendingDecisionId: "PD-11",
      value: "pending_departmental_decision",
      note: "Relaxation of अपेक्षित vs आवश्यक and higher-qualification substitution are pending.",
    },
    requiredDocuments: {
      key: "requiredDocuments",
      classification: "proposed_departmental_requirement",
      pendingDecisionId: "PD-05",
      value: "proposed_only",
      note: "Preliminary document checklist awaits departmental approval.",
    },
    conditionalDocuments: {
      key: "conditionalDocuments",
      classification: "conditional_requirement",
      pendingDecisionId: "PD-05",
      value: "optional_when_not_applicable",
      note: "Conditional documents remain optional unless applicable.",
    },
    registrationSchedule: {
      key: "registrationSchedule",
      classification: "pending_departmental_decision",
      pendingDecisionId: "PD-08",
      value: {
        isOpen: false,
        opensAtIso: null,
        closesAtIso: null,
      },
      note: "Official registration dates/times are not yet announced.",
    },
    approvalHierarchy: {
      key: "approvalHierarchy",
      classification: "pending_departmental_decision",
      pendingDecisionId: "PD-09",
      value: "pending",
      note: "Single-tier vs multi-tier administrative approval hierarchy is pending.",
    },
    verificationCompletenessRequirement: {
      key: "verificationCompletenessRequirement",
      classification: "pending_departmental_decision",
      pendingDecisionId: "PD-09",
      value: {
        allowAcceptWithPendingItemsInTest: false,
      },
      note: "Incomplete verification override rules remain pending.",
    },
    notificationRequirements: {
      key: "notificationRequirements",
      classification: "pending_departmental_decision",
      pendingDecisionId: "PD-10",
      value: "disabled",
      note: "SMS and email notifications remain disabled.",
    },
    correctionAndWithdrawal: {
      key: "correctionAndWithdrawal",
      classification: "pending_departmental_decision",
      pendingDecisionId: "PD-07",
      value: "disabled",
      note: "Post-submission edit/withdrawal/correction workflow remains disabled.",
    },
  },
};

export interface SyntheticTestPolicyOverrides {
  registrationOpen?: boolean;
  allowAcceptWithPendingItemsInTest?: boolean;
}

/**
 * Creates an explicit, non-official synthetic test policy configuration for automated
 * Phase 2 service tests and isolated development previews.
 */
export function createSyntheticTestPolicy(
  overrides: SyntheticTestPolicyOverrides = {}
): DepartmentalPolicyConfig {
  const isOpen = overrides.registrationOpen ?? true;
  return {
    ...PRODUCTION_DEFAULT_POLICY,
    policyId: "synthetic-test-policy-non-official",
    isOfficialSmkcPolicy: false,
    environment: "synthetic_test",
    registrationEnabled: isOpen,
    publicSubmissionEnabled: isOpen,
    adminDecisionsEnabled: true,
    allowSyntheticCapacitySimulation: true,
    trackingRequiresVerifiedIdentity: true,
    applicationLimitSource: "synthetic_test_limit",
    referenceNumberMode: "synthetic_demo_only",
    rules: {
      ...PRODUCTION_DEFAULT_POLICY.rules,
      registrationSchedule: {
        ...PRODUCTION_DEFAULT_POLICY.rules.registrationSchedule,
        value: {
          isOpen,
          opensAtIso: null,
          closesAtIso: null,
        },
      },
      approvalHierarchy: {
        ...PRODUCTION_DEFAULT_POLICY.rules.approvalHierarchy,
        value: "single_tier_test_only",
      },
      verificationCompletenessRequirement: {
        ...PRODUCTION_DEFAULT_POLICY.rules.verificationCompletenessRequirement,
        value: {
          allowAcceptWithPendingItemsInTest:
            overrides.allowAcceptWithPendingItemsInTest ?? true,
        },
      },
    },
  };
}

export const DOCUMENT_UPLOAD_POLICY_CONFIG = {
  allowedContentTypes: ["application/pdf", "image/jpeg", "image/png"] as const,
  maxFileSizeBytes: 2 * 1024 * 1024,
  minFileSizeBytes: 1,
  approvalStatus: "proposed_departmental_requirement" as const,
} as const;
