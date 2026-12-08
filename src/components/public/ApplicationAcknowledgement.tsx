import Link from "next/link";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import type { ApplicationAcknowledgementViewModel } from "@/types/application-status";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { AcknowledgementReceipt } from "./AcknowledgementReceipt";
import styles from "./ApplicationFlows.module.css";
import { ReceiptActions } from "./ReceiptActions";

interface ApplicationAcknowledgementProps {
  receipt: ApplicationAcknowledgementViewModel;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function ApplicationAcknowledgement({
  receipt,
  locale,
  dict,
}: ApplicationAcknowledgementProps) {
  return (
    <div className={styles.stack}>
      {receipt.isDemonstration ? (
        <div className={styles.noPrint}>
          <div className={styles.demoBanner}>
            <div className={styles.referenceRow}>
              <strong style={{ fontSize: "0.95rem" }}>
                {dict.applicationAck.devBannerTitle}
              </strong>
              <StatusBadge variant="pending">
                {dict.applicationForm.devNoticeBadge}
              </StatusBadge>
            </div>
            <p
              style={{
                margin: 0,
                fontSize: "0.875rem",
                color: "var(--smkc-text-secondary)",
              }}
            >
              {dict.applicationAck.devBannerBody}
            </p>
          </div>
        </div>
      ) : null}

      <AcknowledgementReceipt receipt={receipt} locale={locale} dict={dict} />

      <ReceiptActions
        linkedTrackingRef={receipt.linkedTrackingRef}
        courseSlug={receipt.courseSlug}
        locale={locale}
        dict={dict}
      />
    </div>
  );
}

interface AcknowledgementUnavailableProps {
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function AcknowledgementUnavailableNotice({
  locale,
  dict,
}: AcknowledgementUnavailableProps) {
  return (
    <div className={styles.stack}>
      <PageHeading
        eyebrow={dict.organization.initialProgramme}
        title={dict.applicationAck.unavailableTitle}
        actions={
          <StatusBadge variant="closed">
            {dict.applicationForm.unavailableBadge}
          </StatusBadge>
        }
      />

      <Card elevated>
        <CardHeader
          title={dict.applicationAck.unavailableTitle}
          badge={
            <StatusBadge variant="pending">
              {dict.homepage.registrationStatusBadge}
            </StatusBadge>
          }
        />
        <Alert variant="warning">{dict.applicationAck.unavailableBody}</Alert>

        <div className={styles.actionRow} style={{ marginTop: "1.25rem" }}>
          <Link
            href={`/apply?lang=${locale}`}
            className={`${ui.btn} ${ui.btnPrimary}`}
          >
            {dict.courseDetail.backToAllCourses}
          </Link>
          <Link
            href={`/?lang=${locale}`}
            className={`${ui.btn} ${ui.btnOutline}`}
          >
            {dict.applicationAck.backToHomeButton}
          </Link>
        </div>
      </Card>
    </div>
  );
}
