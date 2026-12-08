import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { CourseMasterView } from "@/components/admin/CourseMasterView";
import { getAdminPortalDataset } from "@/lib/admin/admin-portal-data";
import { getPortalDataMode } from "@/lib/api/config";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface AdminCoursesPageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function AdminCoursesPage({
  searchParams,
}: AdminCoursesPageProps) {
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
    <CourseMasterView
      courses={dataset.courses}
      courseStats={dataset.courseStats}
      locale={locale}
      dict={dict}
    />
  );
}
