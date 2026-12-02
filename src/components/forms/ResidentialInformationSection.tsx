"use client";

import type { RefObject } from "react";
import { Card } from "@/components/common/Card";
import { Alert } from "@/components/common/Feedback";
import {
  FormField,
  SelectInput,
  TextareaInput,
  TextInput,
} from "@/components/common/FormControls";
import {
  RESIDENCE_PROOF_OPTIONS,
  SMKC_CITY_OPTIONS,
} from "@/config/application-form.config";
import type {
  ApplicationResidentialData,
  ValidationErrorKey,
} from "@/types/application-form";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationForm.module.css";

interface ResidentialInformationSectionProps {
  data: ApplicationResidentialData;
  errors: Record<string, ValidationErrorKey>;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onChange: (nextData: ApplicationResidentialData) => void;
}

export function ResidentialInformationSection({
  data,
  errors,
  locale,
  dict,
  headingRef,
  onChange,
}: ResidentialInformationSectionProps) {
  const errorText = (key: ValidationErrorKey | undefined): string | undefined =>
    key ? dict.applicationForm.validationErrors[key] : undefined;

  return (
    <Card elevated>
      <div className={styles.sectionHeadingRow}>
        <div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className={styles.sectionHeading}
          >
            {dict.applicationForm.sections.residentialInfoTitle}
          </h2>
          <p className={styles.sectionSubtitle}>
            {dict.applicationForm.sections.residentialInfoSubtitle}
          </p>
        </div>
      </div>

      <Alert variant="warning">
        {dict.applicationForm.residentialSection.cityNotVerifiedNotice}
      </Alert>

      <div className={styles.fieldsGrid} style={{ marginTop: "1rem" }}>
        <FormField
          id="app-city"
          label={dict.applicationForm.residentialSection.cityLabel}
          required
          hint={dict.applicationForm.residentialSection.cityHint}
          error={errorText(errors.city)}
        >
          <SelectInput
            id="app-city"
            name="city"
            value={data.city}
            onChange={(event) =>
              onChange({ ...data, city: event.target.value })
            }
          >
            <option value="">
              {dict.applicationForm.common.selectOptionPlaceholder}
            </option>
            {SMKC_CITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {locale === "mr" ? opt.labelMr : opt.labelEn}
              </option>
            ))}
          </SelectInput>
        </FormField>

        <FormField
          id="app-residence-proof-type"
          label={dict.applicationForm.residentialSection.proofTypeLabel}
          required
          hint={dict.applicationForm.residentialSection.proofTypeHint}
          error={errorText(errors.residenceProofType)}
        >
          <SelectInput
            id="app-residence-proof-type"
            name="residenceProofType"
            value={data.residenceProofType}
            onChange={(event) =>
              onChange({ ...data, residenceProofType: event.target.value })
            }
          >
            <option value="">
              {dict.applicationForm.common.selectOptionPlaceholder}
            </option>
            {RESIDENCE_PROOF_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {locale === "mr" ? opt.labelMr : opt.labelEn}
              </option>
            ))}
          </SelectInput>
        </FormField>

        <div className={styles.fieldFullSpan}>
          <FormField
            id="app-address-line"
            label={dict.applicationForm.residentialSection.addressLabel}
            required
            hint={dict.applicationForm.residentialSection.addressHint}
            error={errorText(errors.addressLine)}
          >
            <TextareaInput
              id="app-address-line"
              name="addressLine"
              value={data.addressLine}
              placeholder={
                dict.applicationForm.residentialSection.addressPlaceholder
              }
              onChange={(event) =>
                onChange({ ...data, addressLine: event.target.value })
              }
            />
          </FormField>
        </div>

        <FormField
          id="app-ward-number"
          label={dict.applicationForm.residentialSection.wardLabel}
          hint={dict.applicationForm.residentialSection.wardHint}
        >
          <TextInput
            id="app-ward-number"
            name="wardNumber"
            value={data.wardNumber}
            placeholder={
              dict.applicationForm.residentialSection.wardPlaceholder
            }
            onChange={(event) =>
              onChange({ ...data, wardNumber: event.target.value })
            }
          />
        </FormField>

        <FormField
          id="app-pin-code"
          label={dict.applicationForm.residentialSection.pinLabel}
          required
          hint={dict.applicationForm.residentialSection.pinHint}
          error={errorText(errors.pinCode)}
        >
          <TextInput
            id="app-pin-code"
            name="pinCode"
            inputMode="numeric"
            maxLength={6}
            value={data.pinCode}
            placeholder="416416"
            onChange={(event) =>
              onChange({ ...data, pinCode: event.target.value })
            }
          />
        </FormField>
      </div>
    </Card>
  );
}
