import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import ui from "@/components/common/ui.module.css";
import { CourseCatalogue } from "@/components/public/CourseCatalogue";
import styles from "@/components/public/HomePage.module.css";
import { ProgrammeOverview } from "@/components/public/ProgrammeOverview";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import {
  type ExternalCourseSummaryDto,
  fetchExternalProgrammeByCode,
  fetchExternalProgrammeCourses,
} from "@/lib/api/public-api";
import { getProgrammeSummaryStats } from "@/lib/courses/catalogue";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function PublicHomePage({ searchParams }: HomePageProps) {
  const resolvedSearchParams = await searchParams;
  const { locale, dict } = await getServerLocaleContext(
    resolvedSearchParams.lang
  );

  if (getPortalDataMode() === "external-api") {
    let liveStats = null;
    let registrationOpen = false;
    let apiErr: PortalApiError | null = null;
    let failed = false;
    let liveCourses: ExternalCourseSummaryDto[] | undefined;

    try {
      const [progRes, coursesRes] = await Promise.all([
        fetchExternalProgrammeByCode("SMKC-WCD-SKILL-2026"),
        fetchExternalProgrammeCourses("SMKC-WCD-SKILL-2026"),
      ]);
      const baseStats = getProgrammeSummaryStats();
      liveStats = {
        ...baseStats,
        totalCourses: progRes.data.courseCount,
        totalListedSeats: coursesRes.data.reduce(
          (sum, c) => sum + c.listedSeatCapacity,
          0
        ),
      };
      registrationOpen = progRes.data.programme.registrationOpen;
      liveCourses = coursesRes.data;
    } catch (err) {
      failed = true;
      apiErr = err instanceof PortalApiError ? err : null;
    }

    if (failed || !liveStats) {
      return (
        <div className={`${ui.container} ${styles.stack}`}>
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
      <div className={`${ui.container} ${styles.stack}`}>
        <ProgrammeOverview
          locale={locale}
          dict={dict}
          stats={liveStats}
          registrationOpen={registrationOpen}
        />
        <CourseCatalogue
          locale={locale}
          dict={dict}
          liveCourses={liveCourses}
        />
      </div>
    );
  }

  const stats = getProgrammeSummaryStats();

  return (
    <div className={`${ui.container} ${styles.stack}`}>
      <ProgrammeOverview locale={locale} dict={dict} stats={stats} />
      <CourseCatalogue locale={locale} dict={dict} />
    </div>
  );
}
