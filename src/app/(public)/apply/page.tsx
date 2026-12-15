import { Alert, StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import { CourseCatalogue } from "@/components/public/CourseCatalogue";
import styles from "@/components/public/HomePage.module.css";
import { ProgrammeStatistics } from "@/components/public/ProgrammeStatistics";
import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import { DEFAULT_PROGRAMME_CODE } from "@/config/programme.config";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import {
  type ExternalCourseSummaryDto,
  fetchExternalProgrammeByCode,
  fetchExternalProgrammeCourses,
} from "@/lib/api/public-api";
import { getProgrammeSummaryStats } from "@/lib/courses/catalogue";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

interface ApplyPageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function ApplyOnlineCataloguePage({
  searchParams,
}: ApplyPageProps) {
  const resolvedSearchParams = await searchParams;
  const { locale, dict } = await getServerLocaleContext(
    resolvedSearchParams.lang
  );
  const stats = getProgrammeSummaryStats();
  let liveStats = stats;
  let liveCourses: ExternalCourseSummaryDto[] | undefined;
  let registrationOpen = false;

  if (getPortalDataMode() === "external-api") {
    try {
      const [programmeResult, coursesResult] = await Promise.all([
        fetchExternalProgrammeByCode(DEFAULT_PROGRAMME_CODE),
        fetchExternalProgrammeCourses(DEFAULT_PROGRAMME_CODE),
      ]);
      liveStats = {
        ...stats,
        totalCourses: programmeResult.data.courseCount,
        totalListedSeats: coursesResult.data.reduce(
          (sum, course) => sum + course.listedSeatCapacity,
          0
        ),
      };
      registrationOpen = programmeResult.data.programme.registrationOpen;
      liveCourses = coursesResult.data;
    } catch (err) {
      return (
        <div className={`${ui.container} ${styles.stack}`}>
          <ApiServiceUnavailableNotice
            locale={locale}
            dict={dict}
            messageEn={err instanceof PortalApiError ? err.messageEn : undefined}
            messageMr={err instanceof PortalApiError ? err.messageMr : undefined}
            correlationId={
              err instanceof PortalApiError ? err.correlationId : undefined
            }
          />
        </div>
      );
    }
  }

  return (
    <div className={`${ui.container} ${styles.stack}`}>
      <PageHeading
        eyebrow={dict.applyPage.eyebrow}
        title={dict.applyPage.title}
        subtitle={dict.applyPage.subtitle}
        actions={
          <StatusBadge variant={registrationOpen ? "open" : "pending"}>
            {registrationOpen
              ? locale === "mr"
                ? "नोंदणी सुरू"
                : "Registration Open"
              : dict.applyPage.noticeBadge}
          </StatusBadge>
        }
      />

      <Alert variant={registrationOpen ? "success" : "info"}>
        {registrationOpen
          ? locale === "mr"
            ? "नोंदणी सुरू आहे. खालील कोर्स निवडा."
            : "Registration is open. Select a course below."
          : dict.applyPage.noticeBody}
      </Alert>

      <ProgrammeStatistics locale={locale} dict={dict} stats={liveStats} />

      <CourseCatalogue
        locale={locale}
        dict={dict}
        liveCourses={liveCourses}
      />
    </div>
  );
}
