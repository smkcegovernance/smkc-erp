import { notFound } from "next/navigation";
import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import ui from "@/components/common/ui.module.css";
import { CourseBreadcrumb } from "@/components/public/CourseBreadcrumb";
import { CourseDetailHeader } from "@/components/public/CourseDetailHeader";
import { CourseDocumentRequirements } from "@/components/public/CourseDocumentRequirements";
import { CourseEligibilityCriteria } from "@/components/public/CourseEligibilityCriteria";
import { CourseImportantInstructions } from "@/components/public/CourseImportantInstructions";
import { CourseRegistrationStatus } from "@/components/public/CourseRegistrationStatus";
import { CourseSummary } from "@/components/public/CourseSummary";
import styles from "@/components/public/CourseDetail.module.css";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import {
  fetchExternalCourseAvailability,
  fetchExternalCourseDetail,
  type ExternalCourseAvailabilityDto,
} from "@/lib/api/public-api";
import { getCourseDetailBySlug } from "@/lib/courses/course-detail";
import { mergeExternalCourseDetail } from "@/lib/api/course-mapper";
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
  const { locale, dict } = await getServerLocaleContext(
    resolvedSearchParams.lang
  );
  let course = getCourseDetailBySlug(slug);
  const previewEnabled = isDevelopmentFormPreviewEnabled();

  let availability: ExternalCourseAvailabilityDto | undefined;
  let apiErr: PortalApiError | null = null;
  let apiFailed = false;
  let isNotFound = false;

  if (getPortalDataMode() === "external-api") {
    try {
      const [detailRes, availRes] = await Promise.all([
        fetchExternalCourseDetail(slug),
        fetchExternalCourseAvailability(slug),
      ]);
      if (!course) {
        throw new PortalApiError({
          code: "MALFORMED_API_RESPONSE",
          messageEn: "Course exists in Oracle but is missing from the frontend presentation master.",
          messageMr: "अभ्यासक्रम Oracle मध्ये उपलब्ध आहे, परंतु फ्रंटएंड प्रस्तुती मास्टरमध्ये उपलब्ध नाही.",
        });
      }
      course = mergeExternalCourseDetail(course, detailRes.data);
      availability = availRes.data;
    } catch (err) {
      if (
        err instanceof PortalApiError &&
        (err.code === "UNKNOWN_COURSE" || err.code === "COURSE_NOT_FOUND")
      ) {
        isNotFound = true;
      } else {
        apiFailed = true;
        apiErr = err instanceof PortalApiError ? err : null;
      }
    }
  }

  if (isNotFound || !course) {
    notFound();
  }

  if (apiFailed) {
    return (
      <div className={`${ui.container} ${styles.pageStack}`}>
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
        availability={availability}
      />
    </div>
  );
}
