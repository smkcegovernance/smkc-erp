"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { StatusBadge } from "@/components/common/Feedback";
import type { ExternalAdminRole, ExternalAdminUserDto } from "@/lib/api/auth-api";
import type { SupportedLocale } from "@/types/i18n";

const ROLE_OPTIONS: ExternalAdminRole[] = [
  "SUPER_ADMIN",
  "IT_ADMIN",
  "DEPARTMENT_ADMIN",
  "PROGRAMME_ADMIN",
  "SCRUTINY_OFFICER",
  "APPROVING_AUTHORITY",
  "REPORT_VIEWER",
  "AUDITOR",
];

export function AdminUsersTable({
  users,
  locale,
}: {
  users: readonly ExternalAdminUserDto[];
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const [newUsername, setNewUsername] = useState("");
  const [newDisplayNameEn, setNewDisplayNameEn] = useState("");
  const [newDisplayNameMr, setNewDisplayNameMr] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newDepartmentCode, setNewDepartmentCode] = useState("WCD");
  const [newRoles, setNewRoles] = useState<string>("DEPARTMENT_ADMIN");
  const [newProgrammes, setNewProgrammes] = useState<string>("SMKC-WCD-SKILL-2026");

  const [editRoles, setEditRoles] = useState<Record<number, string>>({});
  const [editProgrammes, setEditProgrammes] = useState<Record<number, string>>({});
  const [editStatus, setEditStatus] = useState<Record<number, string>>({});

  async function createUser() {
    setCreating(true);
    setError(null);
    try {
      const response = await fetch("/api/bff/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: newUsername.trim(),
          displayNameEn: newDisplayNameEn.trim(),
          displayNameMr: newDisplayNameMr.trim(),
          initialPassword: newPassword,
          departmentCode: newDepartmentCode.trim() || "WCD",
          roles: newRoles
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
          allowedProgrammeCodes: newProgrammes
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setError(locale === "mr" ? payload.error?.messageMr : payload.error?.messageEn);
        return;
      }
      setNewUsername("");
      setNewDisplayNameEn("");
      setNewDisplayNameMr("");
      setNewPassword("");
      router.refresh();
    } finally {
      setCreating(false);
    }
  }

  async function saveUser(user: ExternalAdminUserDto) {
    setBusyId(user.userId);
    setError(null);
    try {
      const response = await fetch(`/api/bff/admin/users/${user.userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayNameEn: user.displayNameEn,
          displayNameMr: user.displayNameMr,
          departmentCode: user.departmentCode,
          accountStatus: editStatus[user.userId] ?? user.accountStatus,
          roles: (editRoles[user.userId] ?? user.roles.join(","))
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
          allowedProgrammeCodes: (editProgrammes[user.userId] ?? user.allowedProgrammeCodes.join(","))
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setError(
          locale === "mr" ? payload.error?.messageMr : payload.error?.messageEn
        );
        return;
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function resetPassword(userId: number) {
    const newPwd = window.prompt(
      locale === "mr" ? "नवीन पासवर्ड (किमान 8 अक्षरे)" : "New password (min 8 chars)"
    );
    if (!newPwd) return;
    setBusyId(userId);
    setError(null);
    try {
      const response = await fetch(`/api/bff/admin/users/${userId}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: newPwd }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setError(locale === "mr" ? payload.error?.messageMr : payload.error?.messageEn);
        return;
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <div style={{ marginBottom: "1rem", display: "grid", gap: "0.5rem" }}>
        <strong>{locale === "mr" ? "नवीन वापरकर्ता तयार करा" : "Create New User"}</strong>
        <input
          placeholder={locale === "mr" ? "युजरनेम" : "Username"}
          value={newUsername}
          onChange={(e) => setNewUsername(e.target.value)}
        />
        <input
          placeholder={locale === "mr" ? "नाव (इंग्रजी)" : "Display name (English)"}
          value={newDisplayNameEn}
          onChange={(e) => setNewDisplayNameEn(e.target.value)}
        />
        <input
          placeholder={locale === "mr" ? "नाव (मराठी)" : "Display name (Marathi)"}
          value={newDisplayNameMr}
          onChange={(e) => setNewDisplayNameMr(e.target.value)}
        />
        <input
          placeholder={locale === "mr" ? "नवीन पासवर्ड" : "Initial password"}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          type="password"
        />
        <input
          placeholder={locale === "mr" ? "विभाग कोड" : "Department code"}
          value={newDepartmentCode}
          onChange={(e) => setNewDepartmentCode(e.target.value)}
        />
        <input
          placeholder={locale === "mr" ? "भूमिका (comma separated)" : "Roles (comma separated)"}
          value={newRoles}
          onChange={(e) => setNewRoles(e.target.value)}
          list="ep-role-options"
        />
        <input
          placeholder={locale === "mr" ? "प्रोग्राम कोड (comma separated)" : "Programme codes (comma separated)"}
          value={newProgrammes}
          onChange={(e) => setNewProgrammes(e.target.value)}
        />
        <datalist id="ep-role-options">
          {ROLE_OPTIONS.map((role) => (
            <option key={role} value={role} />
          ))}
        </datalist>
        <button type="button" onClick={() => void createUser()} disabled={creating}>
          {creating
            ? locale === "mr" ? "तयार करत आहे..." : "Creating..."
            : locale === "mr" ? "वापरकर्ता तयार करा" : "Create user"}
        </button>
      </div>
      {error ? <p role="alert">{error}</p> : null}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ padding: "0.625rem", textAlign: "left" }}>{locale === "mr" ? "वापरकर्ता" : "User"}</th>
            <th style={{ padding: "0.625rem", textAlign: "left" }}>{locale === "mr" ? "भूमिका" : "Roles"}</th>
            <th style={{ padding: "0.625rem", textAlign: "left" }}>{locale === "mr" ? "कार्यक्रम" : "Programmes"}</th>
            <th style={{ padding: "0.625rem", textAlign: "left" }}>{locale === "mr" ? "स्थिती" : "Status"}</th>
            <th style={{ padding: "0.625rem", textAlign: "left" }}>{locale === "mr" ? "कृती" : "Actions"}</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.userId}>
              <td style={{ padding: "0.625rem" }}>
                <strong>{locale === "mr" ? user.displayNameMr : user.displayNameEn}</strong>
                <div style={{ fontFamily: "monospace", fontSize: "0.78rem" }}>{user.username}</div>
              </td>
              <td style={{ padding: "0.625rem" }}>
                <input
                  value={editRoles[user.userId] ?? user.roles.join(", ")}
                  onChange={(e) =>
                    setEditRoles((prev) => ({ ...prev, [user.userId]: e.target.value }))
                  }
                  list="ep-role-options"
                />
              </td>
              <td style={{ padding: "0.625rem" }}>
                <input
                  value={editProgrammes[user.userId] ?? user.allowedProgrammeCodes.join(", ")}
                  onChange={(e) =>
                    setEditProgrammes((prev) => ({ ...prev, [user.userId]: e.target.value }))
                  }
                />
              </td>
              <td style={{ padding: "0.625rem" }}>
                <StatusBadge variant={user.accountStatus === "ACTIVE" ? "open" : "closed"}>
                  {user.accountStatus}
                </StatusBadge>
                <div>
                  <select
                    value={editStatus[user.userId] ?? user.accountStatus}
                    onChange={(e) =>
                      setEditStatus((prev) => ({ ...prev, [user.userId]: e.target.value }))
                    }
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="DISABLED">DISABLED</option>
                    <option value="LOCKED_TEMP">LOCKED_TEMP</option>
                    <option value="PASSWORD_RESET_REQUIRED">PASSWORD_RESET_REQUIRED</option>
                  </select>
                </div>
                {user.isSynthetic ? <div>{locale === "mr" ? "चाचणी खाते" : "Test Account"}</div> : null}
              </td>
              <td style={{ padding: "0.625rem" }}>
                <button
                  type="button"
                  disabled={busyId === user.userId}
                  onClick={() => void saveUser(user)}
                >
                  {locale === "mr" ? "बदल जतन करा" : "Save changes"}
                </button>
                <button
                  type="button"
                  disabled={busyId === user.userId}
                  onClick={() => void resetPassword(user.userId)}
                  style={{ marginLeft: "0.5rem" }}
                >
                  {locale === "mr" ? "पासवर्ड रीसेट" : "Reset password"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
