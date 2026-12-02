import "server-only";
import { randomUUID } from "node:crypto";
import { BackendError } from "@/lib/backend/errors";
import type { ISecurityAuditRepository } from "@/repositories/security-interfaces";
import type { ApplicationRecord } from "@/types/backend";
import type {
  AdminPermission,
  AuthenticatedAdminContext,
} from "@/types/security";

export interface AuthorizeActionRequest {
  context: AuthenticatedAdminContext | null | undefined;
  permission: AdminPermission;
  departmentCode?: string;
  programmeCode?: string;
  resourceType?: string;
  resourceId?: string;
}

/**
 * Deny-by-default server-side RBAC, department-scope, programme-scope, and
 * record-level (IDOR/BOLA) authorization service.
 */
export class AuthorizationService {
  private readonly securityAudit: ISecurityAuditRepository;

  constructor(securityAudit: ISecurityAuditRepository) {
    this.securityAudit = securityAudit;
  }

  private async logDenial(
    eventType: "ACCESS_DENIED" | "PERMISSION_FAILED",
    context: AuthenticatedAdminContext | null | undefined,
    permission: AdminPermission,
    resourceType: string | null,
    resourceId: string | null,
    reasonCode: string
  ): Promise<void> {
    await this.securityAudit.append({
      eventId: `sec-${randomUUID()}`,
      eventType,
      actorId: context?.actor.actorId ?? "anonymous",
      userId: context?.user.userId ?? null,
      sessionId: context?.session.sessionId ?? null,
      resourceType,
      resourceId,
      permissionChecked: permission,
      outcome: "DENIED",
      reasonCode,
      occurredAtIso: new Date().toISOString(),
    });
  }

  async authorizeAction(req: AuthorizeActionRequest): Promise<void> {
    const { context, permission, departmentCode, programmeCode, resourceType, resourceId } =
      req;

    if (!context || !context.user || !context.session) {
      await this.logDenial(
        "ACCESS_DENIED",
        context,
        permission,
        resourceType ?? null,
        resourceId ?? null,
        "UNAUTHENTICATED"
      );
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 401,
        messageEn: "Authentication is required to access this resource.",
        messageMr: "या संसाधनासाठी अधिकृत लॉग-इन आवश्यक आहे.",
      });
    }

    if (
      context.user.status !== "ACTIVE" ||
      context.session.revokedAtIso !== null
    ) {
      await this.logDenial(
        "ACCESS_DENIED",
        context,
        permission,
        resourceType ?? null,
        resourceId ?? null,
        "INACTIVE_ACCOUNT_OR_SESSION"
      );
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 401,
        messageEn: "Session or account is no longer active.",
        messageMr: "सत्र किंवा खाते सध्या सक्रिय नाही.",
      });
    }

    if (!context.user.effectivePermissions.includes(permission)) {
      await this.logDenial(
        "PERMISSION_FAILED",
        context,
        permission,
        resourceType ?? null,
        resourceId ?? null,
        "MISSING_PERMISSION"
      );
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 403,
        messageEn: `Insufficient permission (${permission}) for this operation.`,
        messageMr: `या कार्यवाहीसाठी आवश्यक परवानगी (${permission}) उपलब्ध नाही.`,
      });
    }

    if (
      departmentCode &&
      context.user.departmentCode !== "*" &&
      context.user.departmentCode !== departmentCode
    ) {
      await this.logDenial(
        "ACCESS_DENIED",
        context,
        permission,
        resourceType ?? null,
        resourceId ?? null,
        "DEPARTMENT_SCOPE_MISMATCH"
      );
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 403,
        messageEn: "Access denied outside assigned municipal department scope.",
        messageMr: "नेमलेल्या विभागाबाहेरील माहिती पाहण्याची परवानगी नाही.",
      });
    }

    if (
      programmeCode &&
      !context.user.allowedProgrammeCodes.includes("*") &&
      !context.user.allowedProgrammeCodes.includes(programmeCode)
    ) {
      await this.logDenial(
        "ACCESS_DENIED",
        context,
        permission,
        resourceType ?? null,
        resourceId ?? null,
        "PROGRAMME_SCOPE_MISMATCH"
      );
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 403,
        messageEn: "Access denied outside assigned programme scope.",
        messageMr: "नेमलेल्या कार्यक्रमाबाहेरील माहिती पाहण्याची परवानगी नाही.",
      });
    }
  }

  async authorizeApplicationRecordAccess(
    context: AuthenticatedAdminContext | null | undefined,
    application: ApplicationRecord,
    permission: AdminPermission,
    programmeDepartmentCode: string
  ): Promise<void> {
    await this.authorizeAction({
      context,
      permission,
      departmentCode: programmeDepartmentCode,
      programmeCode: application.programmeCode,
      resourceType: "APPLICATION",
      resourceId: application.applicationNumber,
    });
  }
}
