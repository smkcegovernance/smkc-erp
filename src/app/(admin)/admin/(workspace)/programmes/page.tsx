import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { ProgrammeMasterTable } from "@/components/admin/ProgrammeMasterTable";
import { getAdminPortalDataset } from "@/lib/admin/admin-portal-data";
import { getPortalDataMode } from "@/lib/api/config";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface AdminProgrammesPageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function AdminProgrammesPage({
  searchParams,
}: AdminProgrammesPageProps) {
  const resolved = await searchParams;
  const { locale, dict } = await getServerLocaleContext(resolved.lang);

  if (
    getPortalDataMode() !== "external-api" &&
    !isDevelopmentFormPreviewEnabled()
  ) {
    return <AdminPreviewUnavailable locale={locale} dict={dict} />;
  }

  const dataset = getAdminPortalDataset();

  return (
    <ProgrammeMasterTable
      rows={dataset.programmeSummaries}
      locale={locale}
      dict={dict}
    />
  );
}
