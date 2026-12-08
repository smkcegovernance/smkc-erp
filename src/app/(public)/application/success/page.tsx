import { notFound } from "next/navigation";
import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import ui from "@/components/common/ui.module.css";
import {
  AcknowledgementUnavailableNotice,
  ApplicationAcknowledgement,
} from "@/components/public/ApplicationAcknowledgement";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import {
  fetchExternalAcknowledgement,
  type ExternalApplicationAcknowledgementDto,
} from "@/lib/api/public-api";
import {
  getAllCourseDetails,
  getCourseDetailBySlug,
} from "@/lib/courses/course-detail";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";
import { buildSyntheticAcknowledgementViewModel } from "@/mocks/application-fixtures";
import type { ApplicationAcknowledgementViewModel } from "@/types/application-status";

export const dynamic = "force-dynamic";

interface ApplicationSuccessPageProps {
  searchParams: Promise<{
    lang?: string | string[];
    course?: string | string[];
    reference?: string | string[];
  }>;
}

export default async function ApplicationAcknowledgementPage({
  searchParams,
}: ApplicationSuccessPageProps) {
  const resolvedSearchParams = await searchParams;
  const { locale, dict } = await getServerLocaleContext(
    resolvedSearchParams.lang
  );

  const rawRef = Array.isArray(resolvedSearchParams.reference)
    ? resolvedSearchParams.reference[0]
    : resolvedSearchParams.reference;

  if (getPortalDataMode() === "external-api" && rawRef && rawRef.trim()) {
    let ack: ExternalApplicationAcknowledgementDto | null = null;
    let apiErr: PortalApiError | null = null;
    let apiFailed = false;

    try {
      const ackRes = await fetchExternalAcknowledgement(rawRef.trim());
      ack = ackRes.data;
    } catch (err) {
      apiFailed = true;
      apiErr = err instanceof PortalApiError ? err : null;
    }

    if (apiFailed || !ack) {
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

    const matchedCourse = getAllCourseDetails().find(
      (c) => c.courseCode === ack.courseCode
    );
    const formattedDate = new Date(ack.submittedAtIso).toLocaleString(
      locale === "mr" ? "mr-IN" : "en-IN",
      { dateStyle: "medium", timeStyle: "short" }
    );

    const receipt: ApplicationAcknowledgementViewModel = {
      isDemonstration: false,
      watermarkMr: "",
      watermarkEn: "",
      sampleApplicationNumber: ack.applicationNumber,
      linkedTrackingRef: ack.applicationNumber,
      proposedPatternNoteMr: "",
      proposedPatternNoteEn: "",
      syntheticApplicantName: ack.applicantDisplayName,
      programmeNameMr: dict.organization.initialProgramme,
      programmeNameEn: "Women's Skill Training Programme",
      departmentMr: dict.organization.department,
      departmentEn: "Women & Child Development Department",
      courseCode: ack.courseCode,
      courseSlug: matchedCourse?.slug ?? "tally-basic",
      courseName: ack.courseName,
      durationMr: matchedCourse?.durationMr ?? "",
      durationEn: matchedCourse?.durationEn ?? "",
      syntheticSubmittedAtMr: formattedDate,
      syntheticSubmittedAtEn: formattedDate,
      status: ack.status,
    };

    return (
      <div className={ui.container}>
        <ApplicationAcknowledgement
          receipt={receipt}
          locale={locale}
          dict={dict}
        />
      </div>
    );
  }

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
