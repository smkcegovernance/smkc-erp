import "server-only";
import type {
  AdminPermission,
  AuthenticationPolicyConfig,
  ProposedAdminRoleCode,
} from "@/types/security";

export const ADMIN_SESSION_COOKIE_NAME = "smkc_admin_session";
export const ADMIN_CSRF_COOKIE_NAME = "smkc_admin_csrf";

/**
 * Proposed (non-approved) RBAC role-to-permission matrix for Phase 3 testing.
 * Official SMKC municipal roles and approval hierarchy remain pending (PD-09).
 */
export const PROPOSED_ROLE_PERMISSIONS: Record<
  ProposedAdminRoleCode,
  readonly AdminPermission[]
> = {
  SUPER_ADMIN: [
    "dashboard:view",
    "programmes:view",
    "programmes:manage",
    "courses:view",
    "courses:manage",
    "applications:view",
    "applications:view_applicant_details",
    "applications:view_documents",
    "scrutiny:start",
    "scrutiny:verify_eligibility",
    "scrutiny:verify_documents",
    "applications:accept",
    "applications:reject",
    "reports:view",
    "reports:export",
    "users:manage",
    "roles:assign",
    "settings:manage",
    "audit:view",
  ],
  IT_ADMIN: [
    "dashboard:view",
    "programmes:view",
    "courses:view",
    "users:manage",
    "roles:assign",
    "settings:manage",
    "audit:view",
  ],
  DEPARTMENT_ADMIN: [
    "dashboard:view",
    "programmes:view",
    "programmes:manage",
    "courses:view",
    "courses:manage",
    "applications:view",
    "applications:view_applicant_details",
    "applications:view_documents",
    "scrutiny:start",
    "scrutiny:verify_eligibility",
    "scrutiny:verify_documents",
    "applications:accept",
    "applications:reject",
    "reports:view",
    "reports:export",
    "audit:view",
  ],
  PROGRAMME_ADMIN: [
    "dashboard:view",
    "programmes:view",
    "courses:view",
    "courses:manage",
    "applications:view",
    "applications:view_applicant_details",
    "reports:view",
  ],
  SCRUTINY_OFFICER: [
    "dashboard:view",
    "programmes:view",
    "courses:view",
    "applications:view",
    "applications:view_applicant_details",
    "applications:view_documents",
    "scrutiny:start",
    "scrutiny:verify_eligibility",
    "scrutiny:verify_documents",
  ],
  APPROVING_AUTHORITY: [
    "dashboard:view",
    "programmes:view",
    "courses:view",
    "applications:view",
    "applications:view_applicant_details",
    "applications:view_documents",
    "applications:accept",
    "applications:reject",
    "reports:view",
  ],
  REPORT_VIEWER: [
    "dashboard:view",
    "programmes:view",
    "courses:view",
    "reports:view",
  ],
  AUDITOR: [
    "dashboard:view",
    "programmes:view",
    "courses:view",
    "reports:view",
    "audit:view",
  ],
};

export const PRODUCTION_AUTH_POLICY: AuthenticationPolicyConfig = {
  providerType: "SMKC_STANDALONE_PENDING",
  isOfficialSmkcPolicy: false,
  allowSyntheticAuthInCurrentEnv: false,
  idleTimeoutSeconds: 1800,
  absoluteLifetimeSeconds: 28800,
  maxConcurrentSessions: 2,
  maxFailedLoginAttempts: 5,
  failedLoginWindowSeconds: 900,
  temporaryRestrictionSeconds: 900,
  revokeSessionsOnPasswordChange: true,
  revokeSessionsOnRoleChange: true,
  mfaRequirement: "pending_departmental_decision",
  cookieName: ADMIN_SESSION_COOKIE_NAME,
  csrfCookieName: ADMIN_CSRF_COOKIE_NAME,
};

export function createSyntheticTestAuthPolicy(
  overrides: Partial<AuthenticationPolicyConfig> = {}
): AuthenticationPolicyConfig {
  return {
    ...PRODUCTION_AUTH_POLICY,
    providerType: "SYNTHETIC_TEST_PROVIDER",
    isOfficialSmkcPolicy: false,
    allowSyntheticAuthInCurrentEnv: true,
    ...overrides,
  };
}

export function resolveEffectivePermissions(
  roles: readonly ProposedAdminRoleCode[],
  explicitPermissions: readonly AdminPermission[] = []
): AdminPermission[] {
  const perms = new Set<AdminPermission>(explicitPermissions);
  for (const role of roles) {
    const rolePerms = PROPOSED_ROLE_PERMISSIONS[role];
    if (rolePerms) {
      for (const perm of rolePerms) {
        perms.add(perm);
      }
    }
  }
  return [...perms];
}
