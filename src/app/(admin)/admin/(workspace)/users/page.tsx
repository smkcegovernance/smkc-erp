import { redirect } from "next/navigation";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import { BackNavigation } from "@/components/common/BackNavigation";
import { Card } from "@/components/common/Card";
import { PageHeading } from "@/components/common/PageHeading";
import { AdminUsersTable } from "@/components/admin/AdminUsersTable";
import { fetchExternalAdminUsers } from "@/lib/api/admin-api";
import { getBffSessionToken } from "@/lib/api/bff-helpers";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface AdminUsersPageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function AdminUsersPage({
  searchParams,
}: AdminUsersPageProps) {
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

  let users = null;
  let apiErr: PortalApiError | null = null;
  try {
    users = (await fetchExternalAdminUsers(token)).data;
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

  if (!users) {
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
        eyebrow={locale === "mr" ? "प्रशासकीय प्रवेश" : "Administrative Access"}
        title={locale === "mr" ? "वापरकर्ता व्यवस्थापन" : "User Management"}
        subtitle={locale === "mr"
          ? "WCWC डेटाबेसमधील अधिकृत वापरकर्ते, भूमिका आणि कार्यक्रम प्रवेश."
          : "Authorized WCWC users, roles, and programme access."}
      />
      <Card elevated>
        <div style={{ overflowX: "auto" }}>
          <AdminUsersTable users={users} locale={locale} />
        </div>
      </Card>
    </div>
  );
}
