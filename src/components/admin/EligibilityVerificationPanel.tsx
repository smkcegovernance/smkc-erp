"use client";

import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import {
  FormField,
  SelectInput,
  TextInput,
} from "@/components/common/FormControls";
import { getVerificationStatusConfig } from "@/config/scrutiny.config";
import {
  MAX_VERIFICATION_REMARK_LENGTH,
  getAllowedCriterionVerificationStatuses,
} from "@/lib/admin/scrutiny-logic";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import type {
  EligibilityVerificationItem,
  VerificationStatusCode,
} from "@/types/scrutiny";
import styles from "./AdminPortal.module.css";
import { VerificationStatusBadge } from "./VerificationStatusBadge";

interface EligibilityVerificationPanelProps {
  items: readonly EligibilityVerificationItem[];
  drivingLegalNoteMr?: string;
  drivingLegalNoteEn?: string;
  isEditable: boolean;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  onChangeItem: (
    criterionId: string,
    status: VerificationStatusCode,
    remarks: string
  ) => void;
}

export function EligibilityVerificationPanel({
  items,
  drivingLegalNoteMr,
  drivingLegalNoteEn,
  isEditable,
  locale,
  dict,
  onChangeItem,
}: EligibilityVerificationPanelProps) {
  const s = dict.adminPortal.scrutiny;
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  function formatSyntheticAnswer(item: EligibilityVerificationItem): string {
    if (item.response.selectedEducationLabelMr || item.response.selectedEducationLabelEn) {
      return (
        (locale === "mr"
          ? item.response.selectedEducationLabelMr
          : item.response.selectedEducationLabelEn) ?? ""
      );
    }
    switch (item.response.answer) {
      case "yes":
        return dict.applicationForm.common.yesLabel;
      case "no":
        return dict.applicationForm.common.noLabel;
      case "acknowledged":
        return s.eligibility.acknowledgedResponseLabel;
      case "not_applicable":
        return getVerificationStatusConfig("NOT_APPLICABLE")[
          locale === "mr" ? "labelMr" : "labelEn"
        ];
    }
  }

  return (
    <Card>
      <CardHeader
        title={s.sections.eligibilityTitle}
        badge={
          <StatusBadge variant="info">
            {numberFormatter.format(items.length)} {s.eligibility.criteriaUnit}
          </StatusBadge>
        }
      />

      {!isEditable ? (
        <div style={{ marginBottom: "var(--smkc-space-3)" }}>
          <Alert variant="info">{s.eligibility.lockedNotice}</Alert>
        </div>
      ) : null}

      <div className={styles.criterionList}>
        {items.map((item) => {
          const allowedStatuses = getAllowedCriterionVerificationStatuses(
            item.requirementClassification
          );

          return (
            <article key={item.criterionId} className={styles.criterionRowCard}>
              <div className={styles.criterionHeaderRow}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", alignItems: "center" }}>
                  <span style={{ fontFamily: "monospace", fontWeight: 700, fontSize: "0.8rem" }}>
                    {item.criterionId}
                  </span>
                  {item.requirementClassification === "required_aavashyak" ? (
                    <StatusBadge variant="closed">
                      {dict.catalogue.card.requiredBadge}
                    </StatusBadge>
                  ) : item.requirementClassification === "expected_apekshit" ? (
                    <StatusBadge variant="pending">
                      {dict.catalogue.card.expectedBadge}
                    </StatusBadge>
                  ) : (
                    <StatusBadge variant="info">
                      {dict.courseDetail.generalCriterionBadge}
                    </StatusBadge>
                  )}
                </div>

                <VerificationStatusBadge
                  status={item.verificationStatus}
                  locale={locale}
                />
              </div>

              <div>
                <p
                  lang="mr"
                  style={{
                    margin: 0,
                    fontSize: "var(--smkc-font-size-sm)",
                    fontWeight: 700,
                    color: "var(--smkc-text-primary)",
                  }}
                >
                  {numberFormatter.format(item.order)}. {item.textMr}
                </p>

                <div
                  style={{
                    marginTop: "4px",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "0.4rem",
                  }}
                >
                  <span
                    style={{
                      fontSize: "var(--smkc-font-size-xs)",
                      color: "var(--smkc-text-secondary)",
                    }}
                  >
                    {item.textEn}
                  </span>
                  {item.englishReviewStatus === "pending_review" ? (
                    <StatusBadge variant="pending">
                      {dict.adminPortal.courses.detailPendingReviewTag}
                    </StatusBadge>
                  ) : null}
                </div>
              </div>

              <div
                style={{
                  fontSize: "var(--smkc-font-size-xs)",
                  color: "var(--smkc-text-primary)",
                }}
              >
                <strong>{s.eligibility.applicantResponseLabel}: </strong>
                <span>{formatSyntheticAnswer(item)}</span>
              </div>

              <div className={styles.criterionControlsGrid}>
                <FormField
                  id={`crit-status-${item.criterionId}`}
                  label={s.eligibility.verificationStatusLabel}
                >
                  <SelectInput
                    id={`crit-status-${item.criterionId}`}
                    value={item.verificationStatus}
                    disabled={!isEditable}
                    onChange={(event) =>
                      onChangeItem(
                        item.criterionId,
                        event.target.value as VerificationStatusCode,
                        item.remarks
                      )
                    }
                  >
                    {allowedStatuses.map((code) => {
                      const cfg = getVerificationStatusConfig(code);
                      return (
                        <option key={code} value={code}>
                          {locale === "mr" ? cfg.labelMr : cfg.labelEn}
                        </option>
                      );
                    })}
                  </SelectInput>
                </FormField>

                <div>
                  <FormField
                    id={`crit-remark-${item.criterionId}`}
                    label={s.eligibility.remarksLabel}
                  >
                    <TextInput
                      id={`crit-remark-${item.criterionId}`}
                      value={item.remarks}
                      maxLength={MAX_VERIFICATION_REMARK_LENGTH}
                      disabled={!isEditable}
                      placeholder={s.eligibility.remarksPlaceholder}
                      onChange={(event) =>
                        onChangeItem(
                          item.criterionId,
                          item.verificationStatus,
                          event.target.value
                        )
                      }
                    />
                  </FormField>
                  <p className={styles.remarkCounter}>
                    {numberFormatter.format(item.remarks.length)} /{" "}
                    {numberFormatter.format(MAX_VERIFICATION_REMARK_LENGTH)}
                  </p>
                </div>
              </div>
            </article>
          );
        })}

        {drivingLegalNoteMr ? (
          <aside
            className={styles.drivingLegalBox}
            aria-labelledby="scrutiny-driving-legal-note"
          >
            <div className={styles.criterionHeaderRow}>
              <strong id="scrutiny-driving-legal-note" style={{ color: "var(--smkc-red-dark)" }}>
                {dict.courseDetail.specialNoteTitle}
              </strong>
              <StatusBadge variant="pending">
                {s.eligibility.drivingLegalPendingBadge}
              </StatusBadge>
            </div>
            <p
              lang="mr"
              style={{
                margin: 0,
                fontWeight: 700,
                fontSize: "var(--smkc-font-size-sm)",
                color: "var(--smkc-text-primary)",
              }}
            >
              {drivingLegalNoteMr}
            </p>
            {drivingLegalNoteEn ? (
              <p
                style={{
                  margin: 0,
                  fontSize: "var(--smkc-font-size-xs)",
                  color: "var(--smkc-text-secondary)",
                }}
              >
                {drivingLegalNoteEn}
              </p>
            ) : null}
            <p
              style={{
                margin: 0,
                fontSize: "var(--smkc-font-size-xs)",
                color: "var(--smkc-text-muted)",
              }}
            >
              {dict.courseDetail.specialNotePendingDisclaimer}
            </p>
          </aside>
        ) : null}
      </div>
    </Card>
  );
}
