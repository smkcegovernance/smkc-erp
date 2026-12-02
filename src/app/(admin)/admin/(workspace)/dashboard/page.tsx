import { AdminDashboardView } from "@/components/admin/AdminDashboardView";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { getAdminPortalDataset } from "@/lib/admin/admin-portal-data";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface AdminDashboardPageProps {
  searchParams: Promise<{
    lang?: string | string[];
    programme?: string | string[];
  }>;
}

export default async function AdminDashboardPage({
  searchParams,
}: AdminDashboardPageProps) {
  const resolved = await searchParams;
  const { locale, dict } = await getServerLocaleContext(resolved.lang);

  if (!isDevelopmentFormPreviewEnabled()) {
    return <AdminPreviewUnavailable locale={locale} dict={dict} />;
  }

  const programmeParam = Array.isArray(resolved.programme)
    ? resolved.programme[0]
    : resolved.programme;

  const dataset = getAdminPortalDataset(programmeParam);

  return (
    <AdminDashboardView
      locale={locale}
      dict={dict}
      programmes={dataset.programmes}
      courses={dataset.courses}
      applications={dataset.applications}
      metrics={dataset.metrics}
      courseStats={dataset.courseStats}
    />
  );
}
