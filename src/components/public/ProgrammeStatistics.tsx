import type { ProgrammeSummaryStats } from "@/lib/courses/catalogue-filter";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ProgrammeOverview.module.css";

interface ProgrammeStatisticsProps {
  locale: SupportedLocale;
  dict: TranslationDictionary;
  stats: ProgrammeSummaryStats;
}

function formatDurationRange(
  minDays: number,
  maxDays: number,
  locale: SupportedLocale,
  unit: string
): string {
  const formatter = new Intl.NumberFormat(locale === "mr" ? "mr-IN" : "en-IN");
  return minDays === maxDays
    ? `${formatter.format(minDays)} ${unit}`
    : `${formatter.format(minDays)}–${formatter.format(maxDays)} ${unit}`;
}

export function ProgrammeStatistics({
  locale,
  dict,
  stats,
}: ProgrammeStatisticsProps) {
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  return (
    <div className={styles.statsGrid}>
      <div className={styles.statItem}>
        <span className={styles.statValue}>
          {numberFormatter.format(stats.totalCourses)}
        </span>
        <span className={styles.statLabel}>{dict.homepage.coursesLabel}</span>
      </div>

      <div className={styles.statItem}>
        <span className={styles.statValue}>
          {numberFormatter.format(stats.totalListedSeats)}
        </span>
        <span className={styles.statLabel}>{dict.homepage.seatsLabel}</span>
        <span className={styles.statNote}>{dict.homepage.seatsSubnote}</span>
      </div>

      <div className={styles.statItem}>
        <span className={styles.statValue}>
          {formatDurationRange(
            stats.minDurationDays,
            stats.maxDurationDays,
            locale,
            dict.homepage.durationUnit
          )}
        </span>
        <span className={styles.statLabel}>{dict.homepage.durationLabel}</span>
      </div>
    </div>
  );
}
