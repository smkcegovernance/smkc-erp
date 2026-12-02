import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { ApplicationStatusBadge } from "@/components/public/ApplicationStatusBadge";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import type { SyntheticDecisionHistoryEntry } from "@/types/scrutiny";
import styles from "./AdminPortal.module.css";

interface ApplicationDecisionHistoryProps {
  entries: readonly SyntheticDecisionHistoryEntry[];
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function ApplicationDecisionHistory({
  entries,
  locale,
  dict,
}: ApplicationDecisionHistoryProps) {
  const h = dict.adminPortal.scrutiny.history;

  return (
    <Card>
      <CardHeader
        title={dict.adminPortal.scrutiny.sections.decisionHistoryTitle}
        badge={<StatusBadge variant="pending">{h.demoAuditBadge}</StatusBadge>}
      />

      <div style={{ marginBottom: "var(--smkc-space-3)" }}>
        <Alert variant="info">{h.auditLimitationDisclaimer}</Alert>
      </div>

      <ol className={styles.historyList}>
        {entries.map((entry) => {
          const title = locale === "mr" ? entry.actionTitleMr : entry.actionTitleEn;
          const note = locale === "mr" ? entry.noteMr : entry.noteEn;
          const timestamp = locale === "mr" ? entry.timestampMr : entry.timestampEn;
          const officer = locale === "mr" ? entry.officerLabelMr : entry.officerLabelEn;
          const reason =
            locale === "mr" ? entry.rejectionReasonMr : entry.rejectionReasonEn;

          return (
            <li key={entry.id} className={styles.historyItem}>
              <div className={styles.criterionHeaderRow}>
                <strong style={{ color: "var(--smkc-text-primary)", fontSize: "var(--smkc-font-size-sm)" }}>
                  {title}
                </strong>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.4rem" }}>
                  {entry.previousStatus ? (
                    <>
                      <ApplicationStatusBadge
                        status={entry.previousStatus}
                        locale={locale}
                      />
                      <span aria-hidden="true">→</span>
                    </>
                  ) : null}
                  <ApplicationStatusBadge
                    status={entry.newStatus}
                    locale={locale}
                  />
                </div>
              </div>

              <div
                style={{
                  fontSize: "var(--smkc-font-size-xs)",
                  color: "var(--smkc-text-secondary)",
                }}
              >
                <span>{timestamp}</span> · <strong>{officer}</strong>
              </div>

              <p
                style={{
                  margin: 0,
                  fontSize: "var(--smkc-font-size-xs)",
                  color: "var(--smkc-text-primary)",
                }}
              >
                {note}
              </p>

              {entry.verificationRemarksSummary ? (
                <p
                  style={{
                    margin: 0,
                    fontSize: "0.75rem",
                    color: "var(--smkc-text-secondary)",
                  }}
                >
                  <strong>{h.remarksSummaryLabel}: </strong>
                  {entry.verificationRemarksSummary}
                </p>
              ) : null}

              {reason ? (
                <p
                  style={{
                    margin: 0,
                    fontSize: "var(--smkc-font-size-xs)",
                    color: "var(--smkc-red-dark)",
                    fontWeight: 700,
                  }}
                >
                  <strong>{h.rejectionReasonLabel}: </strong>
                  {reason}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
