/**
 * Preliminary domain interfaces for future phases.
 *
 * NOTE: Fields marked as pending departmental confirmation MUST NOT be enforced
 * or finalized until SMKC department approvals are documented in docs/12-pending-decisions.md.
 */

export type ProgrammeType = "skill_training" | "competition" | "municipal_initiative";

export interface ProgrammeDefinition {
  programmeCode: string;
  slug: string;
  type: ProgrammeType;
  nameMr: string;
  nameEn: string;
  departmentMr: string;
  departmentEn: string;
  isActive: boolean;
}

export type PreliminaryApplicationStatus =
  | "SUBMITTED"
  | "ACCEPTED"
  | "REJECTED";

export interface PreliminaryApplicationSummary {
  applicationNumber: string;
  programmeCode: string;
  courseCode: string;
  status: PreliminaryApplicationStatus;
  rejectionReason: string | null;
  submittedAtIso: string;
}
