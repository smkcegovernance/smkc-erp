import { Card, CardHeader } from "@/components/common/Card";
import { StatusBadge } from "@/components/common/Feedback";
import { ApplicationStatusBadge } from "@/components/public/ApplicationStatusBadge";
import type { AdminDashboardMetrics } from "@/types/admin";
import type { ApplicationStatusCode } from "@/types/application-status";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./AdminPortal.module.css";

interface ApplicationStatusChartProps {
  metrics: AdminDashboardMetrics;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

interface ChartSegment {
  status: ApplicationStatusCode;
  count: number;
  segmentClass: string;
  swatchColor: string;
}

export function ApplicationStatusChart({
  metrics,
  locale,
  dict,
}: ApplicationStatusChartProps) {
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );
  const total = Math.max(1, metrics.totalSyntheticApplications);

  const segments: readonly ChartSegment[] = [
    {
      status: "SUBMITTED",
      count: metrics.submittedCount,
      segmentClass: styles.segSubmitted ?? "",
      swatchColor: "#3b6998",
    },
    {
      status: "UNDER_REVIEW",
      count: metrics.underReviewCount,
      segmentClass: styles.segUnderReview ?? "",
      swatchColor: "#c59819",
    },
    {
      status: "ACCEPTED",
      count: metrics.acceptedCount,
      segmentClass: styles.segAccepted ?? "",
      swatchColor: "#1f7a43",
    },
    {
      status: "REJECTED",
      count: metrics.rejectedCount,
      segmentClass: styles.segRejected ?? "",
      swatchColor: "#be3126",
    },
  ];

  return (
    <Card elevated>
      <CardHeader
        title={dict.adminPortal.dashboard.statusChartTitle}
        badge={
          <StatusBadge variant="info">
            {dict.adminPortal.previewModeBadge}
          </StatusBadge>
        }
      />

      <p
        style={{
          margin: "0 0 var(--smkc-space-3) 0",
          fontSize: "var(--smkc-font-size-xs)",
          color: "var(--smkc-text-secondary)",
        }}
      >
        {dict.adminPortal.dashboard.statusChartSubtitle}
      </p>

      <div
        className={styles.stackedBarTrack}
        role="img"
        aria-label={dict.adminPortal.dashboard.statusChartAriaLabel}
      >
        {segments.map((segment) => {
          const widthPercent =
            metrics.totalSyntheticApplications > 0
              ? (segment.count / total) * 100
              : 0;
          if (widthPercent <= 0) {
            return null;
          }

          return (
            <div
              key={segment.status}
              className={`${styles.barSegment} ${segment.segmentClass}`.trim()}
              style={{ width: `${widthPercent}%` }}
            />
          );
        })}
      </div>

      <ul className={styles.legendList}>
        {segments.map((segment) => {
          const pct =
            metrics.totalSyntheticApplications > 0
              ? Math.round(
                  (segment.count / metrics.totalSyntheticApplications) * 100
                )
              : 0;

          return (
            <li key={segment.status} className={styles.legendRow}>
              <div className={styles.sidebarClusterLeft}>
                <span
                  aria-hidden="true"
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "2px",
                    backgroundColor: segment.swatchColor,
                    display: "inline-block",
                    flexShrink: 0,
                  }}
                />
                <ApplicationStatusBadge
                  status={segment.status}
                  locale={locale}
                />
              </div>
              <span
                style={{
                  fontWeight: 700,
                  color: "var(--smkc-text-primary)",
                }}
              >
                {numberFormatter.format(segment.count)} ({numberFormatter.format(pct)}
                % {dict.adminPortal.dashboard.statusShareSuffix})
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
