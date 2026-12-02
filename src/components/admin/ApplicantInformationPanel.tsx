import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import type { AdminScrutinyRecord } from "@/types/scrutiny";
import styles from "./AdminPortal.module.css";

interface ApplicantInformationPanelProps {
  record: AdminScrutinyRecord;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function ApplicantInformationPanel({
  record,
  locale,
  dict,
}: ApplicantInformationPanelProps) {
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );
  const { profile, tracking } = record;
  const s = dict.adminPortal.scrutiny;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--smkc-space-4)" }}>
      <Card>
        <CardHeader
          title={s.sections.applicantInfoTitle}
          badge={
            <StatusBadge variant="pending">
              {dict.adminPortal.applications.summarySyntheticBadge}
            </StatusBadge>
          }
        />

        <dl className={styles.summaryKvGrid}>
          <div className={styles.summaryKvItem}>
            <dt>{s.fields.fullName}</dt>
            <dd>{tracking.syntheticApplicantName}</dd>
          </div>
          <div className={styles.summaryKvItem}>
            <dt>{s.fields.gender}</dt>
            <dd>{locale === "mr" ? profile.genderMr : profile.genderEn}</dd>
          </div>
          <div className={styles.summaryKvItem}>
            <dt>{s.fields.dobAndAge}</dt>
            <dd>
              {profile.dateOfBirthIso} ({numberFormatter.format(profile.calculatedAge)}{" "}
              {dict.applicationForm.personalSection.yearsUnit})
            </dd>
          </div>
          <div className={styles.summaryKvItem}>
            <dt>{s.fields.mobileMasked}</dt>
            <dd style={{ fontFamily: "monospace" }}>{profile.mobileMasked}</dd>
          </div>
          <div className={styles.summaryKvItem}>
            <dt>{s.fields.emailSynthetic}</dt>
            <dd>{profile.emailSynthetic}</dd>
          </div>
          <div className={styles.summaryKvItem}>
            <dt>{s.fields.highestEducation}</dt>
            <dd>
              {locale === "mr"
                ? profile.highestEducationLabelMr
                : profile.highestEducationLabelEn}
            </dd>
          </div>
        </dl>
      </Card>

      <div className={styles.compactGrid2}>
        <Card>
          <CardHeader title={s.sections.residentialInfoTitle} />
          <Alert variant="info">{s.fields.claimedLocationNote}</Alert>
          <dl className={styles.summaryKvGrid} style={{ marginTop: "var(--smkc-space-3)" }}>
            <div className={styles.summaryKvItem}>
              <dt>{s.fields.city}</dt>
              <dd>
                {(locale === "mr"
                  ? tracking.claimedCityMr
                  : tracking.claimedCityEn) ??
                  dict.adminPortal.applications.cityUnknownLabel}
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{s.fields.wardPlaceholder}</dt>
              <dd>
                {locale === "mr"
                  ? profile.wardPlaceholderMr
                  : profile.wardPlaceholderEn}
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{s.fields.pinCode}</dt>
              <dd style={{ fontFamily: "monospace" }}>{profile.pinCode}</dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{s.fields.residenceProofType}</dt>
              <dd>
                {locale === "mr"
                  ? profile.residenceProofLabelMr
                  : profile.residenceProofLabelEn}
              </dd>
            </div>
            <div className={styles.summaryKvItem} style={{ gridColumn: "1 / -1" }}>
              <dt>{s.fields.addressLine}</dt>
              <dd>
                {locale === "mr" ? profile.addressLineMr : profile.addressLineEn}
              </dd>
            </div>
          </dl>
        </Card>

        <Card>
          <CardHeader title={s.sections.educationalInfoTitle} />
          <dl className={styles.summaryKvGrid}>
            <div className={styles.summaryKvItem}>
              <dt>{s.fields.highestEducation}</dt>
              <dd>
                {locale === "mr"
                  ? profile.highestEducationLabelMr
                  : profile.highestEducationLabelEn}
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{s.fields.courseRequiredEducation}</dt>
              <dd>
                {locale === "mr"
                  ? record.courseEducationStandardLabelMr
                  : record.courseEducationStandardLabelEn}
              </dd>
            </div>
          </dl>
          <p
            style={{
              margin: "var(--smkc-space-3) 0 0 0",
              fontSize: "var(--smkc-font-size-xs)",
              color: "var(--smkc-text-secondary)",
            }}
          >
            {dict.courseDetail.higherQualificationNote}
          </p>
        </Card>
      </div>
    </div>
  );
}
