import { redirect } from "next/navigation";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import { BackNavigation } from "@/components/common/BackNavigation";
import { Card, CardHeader } from "@/components/common/Card";
import { StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import { AdminSettingsPanel } from "@/components/admin/AdminSettingsPanel";
import { fetchExternalAdminSettings } from "@/lib/api/admin-api";
import { getBffSessionToken } from "@/lib/api/bff-helpers";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface AdminSettingsPageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function AdminSettingsPage({
  searchParams,
}: AdminSettingsPageProps) {
  const resolved = await searchParams;
  const { locale, dict } = await getServerLocaleContext(resolved.lang);

  if (
    getPortalDataMode() !== "external-api" &&
    !isDevelopmentFormPreviewEnabled()
  ) {
    return <AdminPreviewUnavailable locale={locale} dict={dict} />;
  }

  const token = await getBffSessionToken();
  if (!token) {
    redirect(`/admin/login?lang=${locale}&sessionExpired=1`);
  }

  let settings = null;
  let apiErr: PortalApiError | null = null;
  try {
    settings = (await fetchExternalAdminSettings(token)).data;
  } catch (err) {
    if (
      err instanceof PortalApiError &&
      (err.code === "UNAUTHORIZED_OPERATION" ||
        err.code === "FORBIDDEN_OPERATION")
    ) {
      redirect(`/admin/login?lang=${locale}&sessionExpired=1`);
    }
    apiErr = err instanceof PortalApiError ? err : null;
  }

  if (!settings) {
    return (
      <ApiServiceUnavailableNotice
        locale={locale}
        dict={dict}
        messageEn={apiErr?.messageEn}
        messageMr={apiErr?.messageMr}
        correlationId={apiErr?.correlationId}
      />
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <BackNavigation
          href="/admin/dashboard"
          fallbackHref="/admin/dashboard"
          label={dict.navigationAids.backToDashboard}
          locale={locale}
        />
        <PageHeading
          eyebrow={locale === "mr" ? "थेट प्रणाली कॉन्फिगरेशन" : "Live System Configuration"}
          title={locale === "mr" ? "पोर्टल सेटिंग्ज" : "Portal Settings"}
          subtitle={locale === "mr"
            ? "Oracle डेटाबेसमधील थेट परंतु सुरक्षित व केवळ-वाचन सेटिंग्ज."
            : "Safe read-only settings loaded from the Oracle database."}
        />

        <AdminSettingsPanel settings={settings} locale={locale} />

        <Card elevated>
          <CardHeader title={locale === "mr" ? "नीती कॉन्फिगरेशन" : "Policy Configuration"} />
          {settings.policies.length === 0 ? (
            <p>{locale === "mr" ? "कोणतीही अतिरिक्त नीतिमत्ता उपलब्ध नाही." : "No additional policies are configured."}</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={{ textAlign: "left", padding: "0.625rem" }}>{locale === "mr" ? "की" : "Key"}</th>
                  <th style={{ textAlign: "left", padding: "0.625rem" }}>{locale === "mr" ? "मूल्य" : "Value"}</th>
                  <th style={{ textAlign: "left", padding: "0.625rem" }}>{locale === "mr" ? "स्थिती" : "Status"}</th>
                </tr>
              </thead>
              <tbody>
                {settings.policies.map((policy) => (
                  <tr key={policy.key}>
                    <td style={{ padding: "0.625rem", fontFamily: "monospace" }}>{policy.key}</td>
                    <td style={{ padding: "0.625rem" }}>{policy.value ?? "—"}</td>
                    <td style={{ padding: "0.625rem" }}>
                      <StatusBadge variant={policy.isActive ? "open" : "pending"}>
                        {policy.isActive
                          ? locale === "mr" ? "सक्रिय" : "Active"
                          : locale === "mr" ? "निष्क्रिय" : "Inactive"}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
    </div>
  );
}
