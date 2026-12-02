import { AdminApplicationsView } from "@/components/admin/AdminApplicationsView";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { getAdminPortalDataset } from "@/lib/admin/admin-portal-data";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";
import type { AdminApplicationStatusFilter } from "@/types/admin";

export const dynamic = "force-dynamic";

interface AdminApplicationsPageProps {
  searchParams: Promise<{
    lang?: string | string[];
    status?: string | string[];
    course?: string | string[];
    programme?: string | string[];
    selected?: string | string[];
  }>;
}

function readSingleParam(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseInitialStatus(raw?: string): AdminApplicationStatusFilter {
  if (
    raw === "SUBMITTED" ||
    raw === "UNDER_REVIEW" ||
    raw === "ACCEPTED" ||
    raw === "REJECTED"
  ) {
    return raw;
  }
  return "ALL";
}

export default async function AdminApplicationsPage({
  searchParams,
}: AdminApplicationsPageProps) {
  const resolved = await searchParams;
  const { locale, dict } = await getServerLocaleContext(resolved.lang);

  if (!isDevelopmentFormPreviewEnabled()) {
    return <AdminPreviewUnavailable locale={locale} dict={dict} />;
  }

  const dataset = getAdminPortalDataset();
  const initialStatus = parseInitialStatus(readSingleParam(resolved.status));
  const initialCourseSlug = readSingleParam(resolved.course) ?? "all";
  const initialProgrammeCode = readSingleParam(resolved.programme) ?? "all";
  const initialSelectedRef = readSingleParam(resolved.selected) ?? "";

  return (
    <AdminApplicationsView
      key={`${initialStatus}|${initialCourseSlug}|${initialProgrammeCode}|${initialSelectedRef}`}
      applications={dataset.applications}
      programmes={dataset.programmes}
      courses={dataset.courses}
      locale={locale}
      dict={dict}
      initialStatus={initialStatus}
      initialCourseSlug={initialCourseSlug}
      initialProgrammeCode={initialProgrammeCode}
      initialSelectedRef={initialSelectedRef}
    />
  );
}
