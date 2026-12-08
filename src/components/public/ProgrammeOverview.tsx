import { Alert, StatusBadge } from "@/components/common/Feedback";
import type { ProgrammeSummaryStats } from "@/lib/courses/catalogue-filter";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { ProgrammeStatistics } from "./ProgrammeStatistics";
import styles from "./ProgrammeOverview.module.css";

interface ProgrammeOverviewProps {
  locale: SupportedLocale;
  dict: TranslationDictionary;
  stats: ProgrammeSummaryStats;
  registrationOpen?: boolean;
}

export function ProgrammeOverview({
  locale,
  dict,
  stats,
  registrationOpen,
}: ProgrammeOverviewProps) {
  const badgeVariant = registrationOpen ? "open" : "pending";
  const badgeLabel = registrationOpen
    ? locale === "mr"
      ? "नोंदणी सुरू आहे"
      : "Registration Open"
    : dict.homepage.registrationStatusBadge;

  return (
    <section
      className={styles.introSection}
      aria-labelledby="programme-overview-heading"
    >
      <div className={styles.introHeader}>
        <div>
          <p className={styles.deptMeta}>
            {dict.homepage.departmentLabel}: {dict.organization.department}
          </p>
          <h1 id="programme-overview-heading" className={styles.title}>
            {dict.homepage.heading}
          </h1>
        </div>
        <StatusBadge variant={badgeVariant}>{badgeLabel}</StatusBadge>
      </div>

      <p className={styles.introBody}>{dict.homepage.intro}</p>

      <Alert variant="info">{dict.homepage.registrationNotice}</Alert>

      <ProgrammeStatistics locale={locale} dict={dict} stats={stats} />
    </section>
  );
}
