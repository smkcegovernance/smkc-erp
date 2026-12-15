import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { BackNavigation } from "@/components/common/BackNavigation";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import { getPortalDataMode } from "@/lib/api/config";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

export default async function AdminApplicationNotFoundPage() {
  const { locale, dict } = await getServerLocaleContext();

  if (
    getPortalDataMode() !== "external-api" &&
    !isDevelopmentFormPreviewEnabled()
  ) {
    return <AdminPreviewUnavailable locale={locale} dict={dict} />;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <BackNavigation
        href="/admin/applications"
        fallbackHref="/admin/applications"
        label={dict.navigationAids.backToApplications}
        locale={locale}
      />

      <PageHeading
        eyebrow={dict.adminPortal.applications.eyebrow}
        title={dict.adminPortal.scrutiny.notFoundTitle}
      />

      <Card elevated>
        <CardHeader
          title={dict.adminPortal.scrutiny.notFoundTitle}
          badge={<StatusBadge variant="closed">404</StatusBadge>}
        />
        <Alert variant="error">{dict.adminPortal.scrutiny.notFoundBody}</Alert>

        <div style={{ marginTop: "1.25rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <BackNavigation
            href="/admin/applications"
            fallbackHref="/admin/applications"
            label={dict.navigationAids.backToApplications}
            locale={locale}
            variant="secondary"
          />
        </div>
      </Card>
    </div>
  );
}
