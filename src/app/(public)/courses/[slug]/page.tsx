import { notFound } from "next/navigation";
import ui from "@/components/common/ui.module.css";
import { CourseBreadcrumb } from "@/components/public/CourseBreadcrumb";
import { CourseDetailHeader } from "@/components/public/CourseDetailHeader";
import { CourseDocumentRequirements } from "@/components/public/CourseDocumentRequirements";
import { CourseEligibilityCriteria } from "@/components/public/CourseEligibilityCriteria";
import { CourseImportantInstructions } from "@/components/public/CourseImportantInstructions";
import { CourseRegistrationStatus } from "@/components/public/CourseRegistrationStatus";
import { CourseSummary } from "@/components/public/CourseSummary";
import styles from "@/components/public/CourseDetail.module.css";
import { getCourseDetailBySlug } from "@/lib/courses/course-detail";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface CourseDetailPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function CourseDetailPage({
  params,
  searchParams,
}: CourseDetailPageProps) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const course = getCourseDetailBySlug(slug);

  if (!course) {
    notFound();
  }

  const { locale, dict } = await getServerLocaleContext(
    resolvedSearchParams.lang
  );
  const previewEnabled = isDevelopmentFormPreviewEnabled();

  return (
    <div className={`${ui.container} ${styles.pageStack}`}>
      <CourseBreadcrumb
        locale={locale}
        dict={dict}
        courseName={course.courseName}
      />

      <CourseDetailHeader course={course} locale={locale} dict={dict} />

      <CourseSummary course={course} locale={locale} dict={dict} />

      <CourseEligibilityCriteria course={course} locale={locale} dict={dict} />

      <CourseDocumentRequirements
        course={course}
        locale={locale}
        dict={dict}
      />

      <CourseImportantInstructions dict={dict} />

      <CourseRegistrationStatus
        courseSlug={course.slug}
        previewEnabled={previewEnabled}
        locale={locale}
        dict={dict}
      />
    </div>
  );
}
