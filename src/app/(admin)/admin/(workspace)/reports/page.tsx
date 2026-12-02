import { AdminModulePlaceholder } from "@/components/admin/AdminModulePlaceholder";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface AdminReportsPageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function AdminReportsPage({
  searchParams,
}: AdminReportsPageProps) {
  const resolved = await searchParams;
  const { locale, dict } = await getServerLocaleContext(resolved.lang);

  if (!isDevelopmentFormPreviewEnabled()) {
    return <AdminPreviewUnavailable locale={locale} dict={dict} />;
  }

  return (
    <AdminModulePlaceholder moduleKey="reports" locale={locale} dict={dict} />
  );
}
