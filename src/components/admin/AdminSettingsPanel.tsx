"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import type { ExternalAdminSettingsDto } from "@/lib/api/admin-api";
import type { SupportedLocale } from "@/types/i18n";

export function AdminSettingsPanel({
  settings,
  locale,
}: {
  settings: ExternalAdminSettingsDto;
  locale: SupportedLocale;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggleRegistration() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/bff/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationOpen: !settings.registrationOpen }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setError(locale === "mr" ? payload.error?.messageMr : payload.error?.messageEn);
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card elevated>
      <CardHeader
        title={locale === "mr" ? "कार्यक्रम नोंदणी" : "Programme Registration"}
        badge={
          <StatusBadge variant={settings.registrationOpen ? "open" : "pending"}>
            {settings.registrationOpen
              ? locale === "mr" ? "सुरू" : "Open"
              : locale === "mr" ? "अद्याप सुरू नाही" : "Not Open"}
          </StatusBadge>
        }
      />
      {error ? <Alert variant="error">{error}</Alert> : null}
      <dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "0.75rem" }}>
        <div><dt>{locale === "mr" ? "कार्यक्रम कोड" : "Programme Code"}</dt><dd>{settings.programmeCode}</dd></div>
        <div><dt>{locale === "mr" ? "स्थिती" : "Status"}</dt><dd>{settings.registrationStatus}</dd></div>
        <div><dt>{locale === "mr" ? "चाचणी प्रमाणीकरण" : "Synthetic Authentication"}</dt><dd>{String(settings.syntheticAuthEnabled)}</dd></div>
      </dl>
      <div style={{ marginTop: "1rem" }}>
        <button type="button" disabled={busy} onClick={() => void toggleRegistration()}>
          {settings.registrationOpen
            ? locale === "mr" ? "नोंदणी बंद करा" : "Close Registration"
            : locale === "mr" ? "नोंदणी सुरू करा" : "Open Registration"}
        </button>
      </div>
    </Card>
  );
}
