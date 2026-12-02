import { Alert, StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import { CourseCatalogue } from "@/components/public/CourseCatalogue";
import styles from "@/components/public/HomePage.module.css";
import { ProgrammeStatistics } from "@/components/public/ProgrammeStatistics";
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

  return (
    <div className={`${ui.container} ${styles.stack}`}>
      <PageHeading
        eyebrow={dict.applyPage.eyebrow}
        title={dict.applyPage.title}
        subtitle={dict.applyPage.subtitle}
        actions={
          <StatusBadge variant="pending">
            {dict.applyPage.noticeBadge}
          </StatusBadge>
        }
      />

      <Alert variant="info">{dict.applyPage.noticeBody}</Alert>

      <ProgrammeStatistics locale={locale} dict={dict} stats={stats} />

      <CourseCatalogue locale={locale} dict={dict} />
    </div>
  );
}
