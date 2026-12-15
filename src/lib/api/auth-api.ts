import "server-only";
import { externalApiFetch } from "./client";

export type ExternalAdminRole =
  | "SUPER_ADMIN"
  | "IT_ADMIN"
  | "DEPARTMENT_ADMIN"
  | "PROGRAMME_ADMIN"
  | "SCRUTINY_OFFICER"
  | "APPROVING_AUTHORITY"
  | "REPORT_VIEWER"
  | "AUDITOR";

export interface ExternalAdminUserDto {
  userId: number;
  username: string;
  displayNameMr: string;
  displayNameEn: string;
  accountStatus: "ACTIVE" | "DISABLED" | "LOCKED_TEMP" | "PASSWORD_RESET_REQUIRED";
  departmentCode: string;
  permissionVersion: number;
  isSynthetic: boolean;
  roles: ExternalAdminRole[];
  effectivePermissions: string[];
  allowedProgrammeCodes: string[];
}

export interface ExternalLoginResponseDto {
  authenticated: boolean;
  token: string;
  csrfToken: string;
  user: ExternalAdminUserDto;
}

export interface ExternalSessionResponseDto {
  authenticated: boolean;
  user: ExternalAdminUserDto;
}

export async function loginExternalAdmin(
  username: string,
  password: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalLoginResponseDto>("/api/v1/auth/login", {
    method: "POST",
    body: { username, password },
    correlationId,
  });
}

export async function resolveExternalAdminSession(
  bearerToken: string,
  correlationId?: string
) {
  return externalApiFetch<ExternalSessionResponseDto>("/api/v1/auth/session", {
    method: "GET",
    bearerToken,
    correlationId,
  });
}

export async function logoutExternalAdmin(
  bearerToken: string,
  correlationId?: string
) {
  return externalApiFetch<{ authenticated: boolean }>("/api/v1/auth/logout", {
    method: "POST",
    bearerToken,
    correlationId,
  });
}

export async function changeExternalAdminPassword(
  bearerToken: string,
  currentPassword: string,
  newPassword: string,
  correlationId?: string
) {
  return externalApiFetch<{ changed: boolean }>("/api/v1/auth/change-password", {
    method: "POST",
    bearerToken,
    body: { currentPassword, newPassword },
    correlationId,
  });
}
