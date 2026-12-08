import { notFound } from "next/navigation";
import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import ui from "@/components/common/ui.module.css";
import { ApplicationFormShell } from "@/components/forms/ApplicationFormShell";
import { RegistrationUnavailableNotice } from "@/components/forms/RegistrationUnavailableNotice";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import { fetchExternalCourseAvailability } from "@/lib/api/public-api";
import { getCourseDetailBySlug } from "@/lib/courses/course-detail";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface ApplyCourseFormPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function ApplyCourseFormPage({
  params,
  searchParams,
}: ApplyCourseFormPageProps) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const course = getCourseDetailBySlug(slug);

  if (!course) {
    notFound();
  }

  const { locale, dict } = await getServerLocaleContext(
    resolvedSearchParams.lang
  );
  const dataMode = getPortalDataMode();

  if (dataMode === "external-api") {
    let isOpen = false;
    let isNotFound = false;
    let apiFailed = false;
    let apiErr: PortalApiError | null = null;

    try {
      const availRes = await fetchExternalCourseAvailability(slug);
      isOpen = availRes.data.isOpen;
    } catch (err) {
      if (err instanceof PortalApiError && err.code === "UNKNOWN_COURSE") {
        isNotFound = true;
      } else {
        apiFailed = true;
        apiErr = err instanceof PortalApiError ? err : null;
      }
    }

    if (isNotFound) {
      notFound();
    }

    if (apiFailed) {
      return (
        <div className={ui.container}>
          <ApiServiceUnavailableNotice
            locale={locale}
            dict={dict}
            messageEn={apiErr?.messageEn}
            messageMr={apiErr?.messageMr}
            correlationId={apiErr?.correlationId}
          />
        </div>
      );
    }

    if (!isOpen) {
      return (
        <RegistrationUnavailableNotice
          course={course}
          locale={locale}
          dict={dict}
        />
      );
    }

    return (
      <div className={ui.container}>
        <ApplicationFormShell
          course={course}
          locale={locale}
          dict={dict}
          dataMode="external-api"
        />
      </div>
    );
  }

  // Server-side guard: strictly prevent exposing the development-only form preview outside
  // local development mode. Never rely on client checks or query parameters.
  if (!isDevelopmentFormPreviewEnabled()) {
    return (
      <RegistrationUnavailableNotice
        course={course}
        locale={locale}
        dict={dict}
      />
    );
  }

  return (
    <div className={ui.container}>
      <ApplicationFormShell
        course={course}
        locale={locale}
        dict={dict}
        dataMode="mock"
      />
    </div>
  );
}
