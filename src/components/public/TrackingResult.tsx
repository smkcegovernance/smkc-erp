import Link from "next/link";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import ui from "@/components/common/ui.module.css";
import { getApplicationStatusConfig } from "@/config/application-status.config";
import type { ApplicationTrackingRecord } from "@/types/application-status";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationFlows.module.css";
import { ApplicationStatusBadge } from "./ApplicationStatusBadge";
import { ApplicationStatusTimeline } from "./ApplicationStatusTimeline";

interface TrackingResultProps {
  record: ApplicationTrackingRecord;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function TrackingResult({
  record,
  locale,
  dict,
}: TrackingResultProps) {
  const statusConfig = getApplicationStatusConfig(record.status);
  const appliedDate =
    locale === "mr" ? record.appliedDateMr : record.appliedDateEn;
  const decisionDate =
    locale === "mr" ? record.decisionDateMr : record.decisionDateEn;
  const rejectionReason =
    locale === "mr" ? record.rejectionReasonMr : record.rejectionReasonEn;

  return (
    <Card elevated>
      <CardHeader
        title={dict.applicationTracking.resultTitle}
        badge={
          <ApplicationStatusBadge status={record.status} locale={locale} />
        }
      />

      <div className={styles.stack}>
        <Alert variant="warning">
          {dict.applicationTracking.syntheticResultBanner}
        </Alert>

        <div className={styles.referenceCard}>
          <div className={styles.referenceRow}>
            <code className={styles.referenceCode}>
              {record.applicationNumber}
            </code>
            <StatusBadge variant="info">
              {dict.applicationTracking.syntheticTag}
            </StatusBadge>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: "0.875rem",
              color: "var(--smkc-text-secondary)",
            }}
          >
            {locale === "mr"
              ? statusConfig.descriptionMr
              : statusConfig.descriptionEn}
          </p>
        </div>

        <dl className={styles.receiptDetailsGrid}>
          <div className={styles.detailCell}>
            <dt>{dict.applicationAck.syntheticApplicantLabel}</dt>
            <dd>{record.syntheticApplicantName}</dd>
          </div>

          <div className={styles.detailCell}>
            <dt>{dict.applicationAck.courseNameLabel}</dt>
            <dd lang="en">
              {record.courseName} ({record.courseCode})
            </dd>
          </div>

          <div className={styles.detailCell}>
            <dt>{dict.courseDetail.durationLabel}</dt>
            <dd>{locale === "mr" ? record.durationMr : record.durationEn}</dd>
          </div>

          <div className={styles.detailCell}>
            <dt>{dict.applicationTracking.appliedDateLabel}</dt>
            <dd>{appliedDate}</dd>
          </div>

          {decisionDate ? (
            <div className={styles.detailCell}>
              <dt>{dict.applicationTracking.decisionDateLabel}</dt>
              <dd>{decisionDate}</dd>
            </div>
          ) : null}
        </dl>

        {record.status === "REJECTED" && rejectionReason ? (
          <aside
            className={styles.rejectionPanel}
            aria-labelledby="tracking-rejection-heading"
          >
            <div className={styles.referenceRow}>
              <h3
                id="tracking-rejection-heading"
                style={{ margin: 0, fontSize: "1rem" }}
              >
                {dict.applicationTracking.rejectionSectionTitle}
              </h3>
              <StatusBadge variant="closed">
                {dict.applicationTracking.fictionalReasonBadge}
              </StatusBadge>
            </div>
            {decisionDate ? (
              <p style={{ margin: 0, fontSize: "0.8rem", fontWeight: 600 }}>
                {dict.applicationTracking.decisionDateLabel}: {decisionDate}
              </p>
            ) : null}
            <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: 600 }}>
              {rejectionReason}
            </p>
            <p style={{ margin: 0, fontSize: "0.75rem" }}>
              {dict.applicationTracking.rejectionFooterNote}
            </p>
          </aside>
        ) : null}

        <div>
          <h3
            style={{
              margin: 0,
              fontSize: "1rem",
              fontWeight: 700,
              color: "var(--smkc-text-primary)",
            }}
          >
            {dict.applicationTracking.historyTitle}
          </h3>
          <ApplicationStatusTimeline
            history={record.history}
            locale={locale}
            dict={dict}
          />
        </div>

        <div className={styles.actionRow}>
          <Link
            href={`/courses/${record.courseSlug}?lang=${locale}`}
            className={`${ui.btn} ${ui.btnOutline}`}
          >
            {dict.applicationAck.backToCourseButton}
          </Link>
          <Link
            href={`/?lang=${locale}`}
            className={`${ui.btn} ${ui.btnSecondary}`}
          >
            {dict.applicationAck.backToHomeButton}
          </Link>
        </div>
      </div>
    </Card>
  );
}
