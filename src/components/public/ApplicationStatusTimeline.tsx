import { StatusBadge, type StatusVariant } from "@/components/common/Feedback";
import type {
  ApplicationProgressMilestone,
  ApplicationStageState,
} from "@/types/application-status";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationFlows.module.css";

interface ApplicationStatusTimelineProps {
  history: readonly ApplicationProgressMilestone[];
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

function getStageBadgeProps(
  state: ApplicationStageState,
  dict: TranslationDictionary
): { label: string; variant: StatusVariant; markerClass: string; symbol: string } {
  switch (state) {
    case "completed":
      return {
        label: dict.applicationTracking.stageStates.completed,
        variant: "open",
        markerClass: styles.markerCompleted ?? "",
        symbol: "✓",
      };
    case "current":
      return {
        label: dict.applicationTracking.stageStates.current,
        variant: "pending",
        markerClass: styles.markerCurrent ?? "",
        symbol: "◔",
      };
    case "rejected":
      return {
        label: dict.applicationTracking.stageStates.rejected,
        variant: "closed",
        markerClass: styles.markerRejected ?? "",
        symbol: "✕",
      };
    case "pending":
      return {
        label: dict.applicationTracking.stageStates.pending,
        variant: "info",
        markerClass: styles.markerPending ?? "",
        symbol: "•",
      };
  }
}

export function ApplicationStatusTimeline({
  history,
  locale,
  dict,
}: ApplicationStatusTimelineProps) {
  return (
    <ol className={styles.timelineList}>
      {history.map((milestone) => {
        const visual = getStageBadgeProps(milestone.state, dict);
        const title = locale === "mr" ? milestone.titleMr : milestone.titleEn;
        const dateLabel =
          locale === "mr" ? milestone.dateLabelMr : milestone.dateLabelEn;
        const note = locale === "mr" ? milestone.noteMr : milestone.noteEn;

        return (
          <li key={milestone.stageKey} className={styles.timelineItem}>
            <span
              className={`${styles.timelineMarker ?? ""} ${visual.markerClass}`.trim()}
              aria-hidden="true"
            >
              {visual.symbol}
            </span>

            <div className={styles.timelineContent}>
              <div className={styles.timelineHeader}>
                <p className={styles.timelineTitle}>{title}</p>
                <StatusBadge variant={visual.variant}>
                  {visual.label}
                </StatusBadge>
              </div>

              {dateLabel ? (
                <p className={styles.timelineMeta}>{dateLabel}</p>
              ) : null}

              {note ? <p className={styles.timelineMeta}>{note}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
