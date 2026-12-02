import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { ApplicationStatusBadge } from "@/components/public/ApplicationStatusBadge";
import { computeScrutinySummary } from "@/lib/admin/scrutiny-logic";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import type { AdminScrutinyRecord } from "@/types/scrutiny";
import styles from "./AdminPortal.module.css";

interface ScrutinySummaryProps {
  record: AdminScrutinyRecord;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function ScrutinySummary({
  record,
  locale,
  dict,
}: ScrutinySummaryProps) {
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );
  const summary = computeScrutinySummary(record);
  const s = dict.adminPortal.scrutiny.summary;

  return (
    <Card elevated>
      <CardHeader
        title={dict.adminPortal.scrutiny.sections.scrutinySummaryTitle}
        badge={
          <ApplicationStatusBadge
            status={record.tracking.status}
            locale={locale}
          />
        }
      />

      {summary.outstandingCount > 0 ? (
        <div style={{ marginBottom: "var(--smkc-space-3)" }}>
          <Alert variant="warning">
            {s.outstandingItemsWarningPrefix}{" "}
            {numberFormatter.format(summary.outstandingCount)}{" "}
            {s.outstandingItemsWarningSuffix}
          </Alert>
        </div>
      ) : (
        <div style={{ marginBottom: "var(--smkc-space-3)" }}>
          <Alert variant="success">{s.allApplicableVerifiedNote}</Alert>
        </div>
      )}

      <div className={styles.compactGrid2}>
        <dl className={styles.summaryKvGrid}>
          <div className={styles.summaryKvItem}>
            <dt>{s.totalApplicableCriteria}</dt>
            <dd>{numberFormatter.format(summary.totalApplicableCriteria)}</dd>
          </div>
          <div className={styles.summaryKvItem}>
            <dt>{s.verifiedCriteria}</dt>
            <dd>{numberFormatter.format(summary.verifiedCriteria)}</dd>
          </div>
          <div className={styles.summaryKvItem}>
            <dt>{s.pendingCriteria}</dt>
            <dd>{numberFormatter.format(summary.pendingCriteria)}</dd>
          </div>
          <div className={styles.summaryKvItem}>
            <dt>{s.discrepancyCriteria}</dt>
            <dd>{numberFormatter.format(summary.discrepancyCriteria)}</dd>
          </div>
          <div className={styles.summaryKvItem}>
            <dt>{s.notApplicableCriteria}</dt>
            <dd>{numberFormatter.format(summary.notApplicableCriteria)}</dd>
          </div>
        </dl>

        <dl className={styles.summaryKvGrid}>
          <div className={styles.summaryKvItem}>
            <dt>{s.applicableDocuments}</dt>
            <dd>{numberFormatter.format(summary.applicableDocuments)}</dd>
          </div>
          <div className={styles.summaryKvItem}>
            <dt>{s.verifiedDocuments}</dt>
            <dd>{numberFormatter.format(summary.verifiedDocuments)}</dd>
          </div>
          <div className={styles.summaryKvItem}>
            <dt>{s.pendingDocuments}</dt>
            <dd>{numberFormatter.format(summary.pendingDocuments)}</dd>
          </div>
          <div className={styles.summaryKvItem}>
            <dt>{s.discrepancyDocuments}</dt>
            <dd>{numberFormatter.format(summary.discrepancyDocuments)}</dd>
          </div>
          <div className={styles.summaryKvItem}>
            <dt>{s.notApplicableDocuments}</dt>
            <dd>{numberFormatter.format(summary.notApplicableDocuments)}</dd>
          </div>
        </dl>
      </div>

      <dl
        className={styles.summaryKvGrid}
        style={{
          marginTop: "var(--smkc-space-4)",
          paddingTop: "var(--smkc-space-3)",
          borderTop: "1px solid var(--smkc-border-subtle)",
        }}
      >
        <div className={styles.summaryKvItem}>
          <dt>{s.remarksCountLabel}</dt>
          <dd>{numberFormatter.format(summary.remarksCount)}</dd>
        </div>
        <div className={styles.summaryKvItem}>
          <dt>{s.declarationStatusLabel}</dt>
          <dd>
            <StatusBadge
              variant={summary.declarationAccepted ? "open" : "closed"}
            >
              {summary.declarationAccepted
                ? s.declarationAcknowledged
                : s.declarationMissing}
            </StatusBadge>
          </dd>
        </div>
        <div className={styles.summaryKvItem}>
          <dt>{s.noAutoScoreLabel}</dt>
          <dd style={{ fontWeight: 500, fontSize: "var(--smkc-font-size-xs)" }}>
            {s.noAutoScoreNote}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
