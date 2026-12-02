import { notFound } from "next/navigation";
import { AdminApplicationDetail } from "@/components/admin/AdminApplicationDetail";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { findScrutinyRecordByReference } from "@/lib/admin/scrutiny-data";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface AdminApplicationDetailPageProps {
  params: Promise<{ reference: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function AdminApplicationDetailPage({
  params,
  searchParams,
}: AdminApplicationDetailPageProps) {
  const [{ reference }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);
  const { locale, dict } = await getServerLocaleContext(
    resolvedSearchParams.lang
  );

  // Strict server-side authorization gate BEFORE accessing synthetic scrutiny fixtures
  if (!isDevelopmentFormPreviewEnabled()) {
    return <AdminPreviewUnavailable locale={locale} dict={dict} />;
  }

  const initialRecord = findScrutinyRecordByReference(decodeURIComponent(reference));
  if (!initialRecord) {
    notFound();
  }

  return (
    <AdminApplicationDetail
      initialRecord={initialRecord}
      locale={locale}
      dict={dict}
    />
  );
}
