"use client";

import { Alert, StatusBadge } from "@/components/common/Feedback";
import { ChoiceInput } from "@/components/common/FormControls";
import type {
  DeclarationConfiguration,
  ValidationErrorKey,
} from "@/types/application-form";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationForm.module.css";

interface DeclarationSectionProps {
  declaration: DeclarationConfiguration;
  accepted: boolean;
  error?: ValidationErrorKey;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  onChangeAccepted: (nextValue: boolean) => void;
}

export function DeclarationSection({
  declaration,
  accepted,
  error,
  locale,
  dict,
  onChangeAccepted,
}: DeclarationSectionProps) {
  const title = locale === "mr" ? declaration.titleMr : declaration.titleEn;
  const disclaimer =
    locale === "mr" ? declaration.disclaimerMr : declaration.disclaimerEn;
  const statements =
    locale === "mr" ? declaration.statementsMr : declaration.statementsEn;
  const checkboxLabel =
    locale === "mr"
      ? declaration.checkboxLabelMr
      : declaration.checkboxLabelEn;

  return (
    <section
      className={styles.declarationBox}
      aria-labelledby="provisional-declaration-heading"
    >
      <div className={styles.docHeaderRow}>
        <h3
          id="provisional-declaration-heading"
          className={styles.docGroupHeading}
          style={{ borderBottom: 0, paddingBottom: 0 }}
        >
          {title}
        </h3>
        <StatusBadge variant="pending">
          {dict.applicationForm.declarationSection.provisionalBadge}
        </StatusBadge>
      </div>

      <Alert variant="warning">{disclaimer}</Alert>

      <ol className={styles.declarationList}>
        {statements.map((stmt) => (
          <li key={stmt}>{stmt}</li>
        ))}
      </ol>

      <ChoiceInput
        choiceType="checkbox"
        id="app-declaration-checkbox"
        checked={accepted}
        label={checkboxLabel}
        onChange={(event) => onChangeAccepted(event.target.checked)}
      />

      {error ? (
        <p
          role="alert"
          style={{
            margin: 0,
            fontSize: "0.75rem",
            fontWeight: 600,
            color: "var(--smkc-status-error-text)",
          }}
        >
          {dict.applicationForm.validationErrors[error]}
        </p>
      ) : null}
    </section>
  );
}
