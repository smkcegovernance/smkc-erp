import { notFound } from "next/navigation";
import ui from "@/components/common/ui.module.css";
import { ApplicationFormShell } from "@/components/forms/ApplicationFormShell";
import { RegistrationUnavailableNotice } from "@/components/forms/RegistrationUnavailableNotice";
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
      <ApplicationFormShell course={course} locale={locale} dict={dict} />
    </div>
  );
}
