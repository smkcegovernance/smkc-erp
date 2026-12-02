import ui from "@/components/common/ui.module.css";
import { CourseCatalogue } from "@/components/public/CourseCatalogue";
import styles from "@/components/public/HomePage.module.css";
import { ProgrammeOverview } from "@/components/public/ProgrammeOverview";
import { getProgrammeSummaryStats } from "@/lib/courses/catalogue";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

interface HomePageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function PublicHomePage({ searchParams }: HomePageProps) {
  const resolvedSearchParams = await searchParams;
  const { locale, dict } = await getServerLocaleContext(
    resolvedSearchParams.lang
  );
  const stats = getProgrammeSummaryStats();

  return (
    <div className={`${ui.container} ${styles.stack}`}>
      <ProgrammeOverview locale={locale} dict={dict} stats={stats} />
      <CourseCatalogue locale={locale} dict={dict} />
    </div>
  );
}
