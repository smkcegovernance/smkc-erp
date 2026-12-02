import { SmkcLogo } from "@/components/common/SmkcLogo";
import type { ApplicationAcknowledgementViewModel } from "@/types/application-status";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationFlows.module.css";
import { ApplicationReferenceNumber } from "./ApplicationReferenceNumber";
import { ApplicationStatusBadge } from "./ApplicationStatusBadge";

interface AcknowledgementReceiptProps {
  receipt: ApplicationAcknowledgementViewModel;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function AcknowledgementReceipt({
  receipt,
  locale,
  dict,
}: AcknowledgementReceiptProps) {
  return (
    <article
      className={styles.receiptSheet}
      aria-labelledby="acknowledgement-receipt-heading"
    >
      <div className={styles.watermarkStrip} role="note">
        {locale === "mr" ? receipt.watermarkMr : receipt.watermarkEn}
      </div>

      <header className={styles.receiptHeader}>
        <div className={styles.receiptBrandCluster}>
          <SmkcLogo
            variant="mobile"
            alt={dict.accessibility.logoAlt}
            priority
          />
          <div>
            <p className={styles.receiptOrgTitle}>
              {dict.organization.name} — {dict.organization.portalTitle}
            </p>
            <h1
              id="acknowledgement-receipt-heading"
              className={styles.receiptDocHeading}
            >
              {dict.applicationAck.receiptTitle}
            </h1>
            <p
              style={{
                margin: "2px 0 0 0",
                fontSize: "0.75rem",
                color: "var(--smkc-text-muted)",
              }}
            >
              {locale === "mr" ? receipt.departmentMr : receipt.departmentEn}
            </p>
          </div>
        </div>

        <ApplicationStatusBadge status={receipt.status} locale={locale} />
      </header>

      <ApplicationReferenceNumber
        referenceNumber={receipt.sampleApplicationNumber}
        patternNoteMr={receipt.proposedPatternNoteMr}
        patternNoteEn={receipt.proposedPatternNoteEn}
        locale={locale}
        dict={dict}
      />

      <dl className={styles.receiptDetailsGrid}>
        <div className={styles.detailCell}>
          <dt>{dict.applicationAck.syntheticApplicantLabel}</dt>
          <dd>{receipt.syntheticApplicantName}</dd>
        </div>

        <div className={styles.detailCell}>
          <dt>{dict.applicationAck.programmeLabel}</dt>
          <dd>
            {locale === "mr"
              ? receipt.programmeNameMr
              : receipt.programmeNameEn}
          </dd>
        </div>

        <div className={styles.detailCell}>
          <dt>{dict.applicationAck.courseNameLabel}</dt>
          <dd lang="en">{receipt.courseName}</dd>
        </div>

        <div className={styles.detailCell}>
          <dt>{dict.courseDetail.courseCodeLabel}</dt>
          <dd>{receipt.courseCode}</dd>
        </div>

        <div className={styles.detailCell}>
          <dt>{dict.courseDetail.durationLabel}</dt>
          <dd>{locale === "mr" ? receipt.durationMr : receipt.durationEn}</dd>
        </div>

        <div className={styles.detailCell}>
          <dt>{dict.applicationAck.submittedDateLabel}</dt>
          <dd>
            {locale === "mr"
              ? receipt.syntheticSubmittedAtMr
              : receipt.syntheticSubmittedAtEn}
          </dd>
        </div>
      </dl>

      <section className={styles.instructionsPanel}>
        <h2 className={styles.instructionsTitle}>
          {dict.applicationAck.instructionsHeading}
        </h2>
        <ul className={styles.instructionsList}>
          <li>{dict.applicationAck.instructionNotFinalAdmission}</li>
          <li>{dict.applicationAck.instructionKeepRef}</li>
          <li>{dict.applicationAck.instructionTrackingInfo}</li>
        </ul>
      </section>
    </article>
  );
}
