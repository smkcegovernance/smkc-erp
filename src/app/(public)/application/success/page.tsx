import { notFound } from "next/navigation";
import ui from "@/components/common/ui.module.css";
import {
  AcknowledgementUnavailableNotice,
  ApplicationAcknowledgement,
} from "@/components/public/ApplicationAcknowledgement";
import { getCourseDetailBySlug } from "@/lib/courses/course-detail";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";
import { buildSyntheticAcknowledgementViewModel } from "@/mocks/application-fixtures";

export const dynamic = "force-dynamic";

interface ApplicationSuccessPageProps {
  searchParams: Promise<{ lang?: string | string[]; course?: string | string[] }>;
}

export default async function ApplicationAcknowledgementPage({
  searchParams,
}: ApplicationSuccessPageProps) {
  const resolvedSearchParams = await searchParams;
  const { locale, dict } = await getServerLocaleContext(
    resolvedSearchParams.lang
  );

  // Server-side guard: restrict sample acknowledgement receipts strictly to local dev mode.
  if (!isDevelopmentFormPreviewEnabled()) {
    return (
      <div className={ui.container}>
        <AcknowledgementUnavailableNotice locale={locale} dict={dict} />
      </div>
    );
  }

  const rawCourse = Array.isArray(resolvedSearchParams.course)
    ? resolvedSearchParams.course[0]
    : resolvedSearchParams.course;
  const targetSlug =
    rawCourse && rawCourse.trim().length > 0 ? rawCourse.trim() : "tally-basic";

  const course = getCourseDetailBySlug(targetSlug);
  if (!course) {
    notFound();
  }

  const receipt = buildSyntheticAcknowledgementViewModel({
    srNo: course.srNo,
    courseCode: course.courseCode,
    slug: course.slug,
    courseName: course.courseName,
    durationMr: course.durationMr,
    durationEn: course.durationEn,
  });

  return (
    <div className={ui.container}>
      <ApplicationAcknowledgement receipt={receipt} locale={locale} dict={dict} />
    </div>
  );
}
