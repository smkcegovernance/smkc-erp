import { notFound, redirect } from "next/navigation";
import { AdminApplicationDetail } from "@/components/admin/AdminApplicationDetail";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import { fetchExternalAdminApplicationDetail } from "@/lib/api/admin-api";
import { mapExternalDetailToScrutinyRecord } from "@/lib/api/admin-mapper";
import { getBffSessionToken } from "@/lib/api/bff-helpers";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import { findScrutinyRecordByReference } from "@/lib/admin/scrutiny-data";
import { getAllCourseDetails } from "@/lib/courses/course-detail";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";
import type { AdminScrutinyRecord } from "@/types/scrutiny";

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
  const decodedRef = decodeURIComponent(reference);

  if (getPortalDataMode() === "external-api") {
    const token = await getBffSessionToken();
    if (!token) {
      redirect(`/admin/login?lang=${locale}&sessionExpired=1`);
    }

    let liveRecord: AdminScrutinyRecord | null = null;
    let redirectExpired = false;
    let isNotFound = false;
    let apiFailed = false;
    let apiErr: PortalApiError | null = null;

    try {
      const detailRes = await fetchExternalAdminApplicationDetail(
        token,
        decodedRef
      );
      const courses = getAllCourseDetails();
      liveRecord = mapExternalDetailToScrutinyRecord(detailRes.data, courses);
    } catch (err) {
      if (err instanceof PortalApiError) {
        if (
          err.code === "UNAUTHORIZED_OPERATION" ||
          err.code === "FORBIDDEN_OPERATION"
        ) {
          redirectExpired = true;
        } else if (
          err.code === "INVALID_APPLICATION_REFERENCE" ||
          err.code === "APPLICATION_NOT_FOUND"
        ) {
          isNotFound = true;
        } else {
          apiFailed = true;
          apiErr = err;
        }
      } else {
        apiFailed = true;
      }
    }

    if (redirectExpired) {
      redirect(`/admin/login?lang=${locale}&sessionExpired=1`);
    }
    if (isNotFound) {
      notFound();
    }
    if (apiFailed || !liveRecord) {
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
      <AdminApplicationDetail
        initialRecord={liveRecord}
        locale={locale}
        dict={dict}
        dataMode="external-api"
      />
    );
  }

  // Strict server-side authorization gate BEFORE accessing synthetic scrutiny fixtures
  if (!isDevelopmentFormPreviewEnabled()) {
    return <AdminPreviewUnavailable locale={locale} dict={dict} />;
  }

  const initialRecord = findScrutinyRecordByReference(decodedRef);
  if (!initialRecord) {
    notFound();
  }

  return (
    <AdminApplicationDetail
      initialRecord={initialRecord}
      locale={locale}
      dict={dict}
      dataMode="mock"
    />
  );
}
