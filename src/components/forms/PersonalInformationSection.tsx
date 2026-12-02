"use client";

import type { RefObject } from "react";
import { Card } from "@/components/common/Card";
import { Alert } from "@/components/common/Feedback";
import {
  FormField,
  SelectInput,
  TextInput,
} from "@/components/common/FormControls";
import {
  EDUCATION_LEVEL_OPTIONS,
  GENDER_OPTIONS_WCD,
} from "@/config/application-form.config";
import type {
  ApplicationPersonalData,
  ValidationErrorKey,
} from "@/types/application-form";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { calculateAgeFromIsoDate } from "@/validations/application-form";
import styles from "./ApplicationForm.module.css";

interface PersonalInformationSectionProps {
  data: ApplicationPersonalData;
  errors: Record<string, ValidationErrorKey>;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onChange: (nextData: ApplicationPersonalData) => void;
}

export function PersonalInformationSection({
  data,
  errors,
  locale,
  dict,
  headingRef,
  onChange,
}: PersonalInformationSectionProps) {
  const ageCheck =
    data.dateOfBirth.trim().length > 0
      ? calculateAgeFromIsoDate(data.dateOfBirth)
      : null;

  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  const ageDisplay =
    ageCheck && ageCheck.valid && ageCheck.ageYears !== null
      ? `${numberFormatter.format(ageCheck.ageYears)} ${dict.applicationForm.personalSection.yearsUnit}`
      : dict.applicationForm.personalSection.agePendingInput;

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
            {dict.applicationForm.sections.personalInfoTitle}
          </h2>
          <p className={styles.sectionSubtitle}>
            {dict.applicationForm.sections.personalInfoSubtitle}
          </p>
        </div>
      </div>

      <Alert variant="info">
        {dict.applicationForm.personalSection.noSensitiveDataNotice}
      </Alert>

      <div className={styles.fieldsGrid} style={{ marginTop: "1rem" }}>
        <div className={styles.fieldFullSpan}>
          <FormField
            id="app-full-name"
            label={dict.applicationForm.personalSection.fullNameLabel}
            required
            hint={dict.applicationForm.personalSection.fullNameHint}
            error={errorText(errors.fullName)}
          >
            <TextInput
              id="app-full-name"
              name="fullName"
              value={data.fullName}
              placeholder={
                dict.applicationForm.personalSection.fullNamePlaceholder
              }
              autoComplete="off"
              onChange={(event) =>
                onChange({ ...data, fullName: event.target.value })
              }
            />
          </FormField>
        </div>

        <FormField
          id="app-gender"
          label={dict.applicationForm.personalSection.genderLabel}
          required
          hint={dict.applicationForm.personalSection.genderHint}
          error={errorText(errors.gender)}
        >
          <SelectInput
            id="app-gender"
            name="gender"
            value={data.gender}
            onChange={(event) =>
              onChange({ ...data, gender: event.target.value })
            }
          >
            {GENDER_OPTIONS_WCD.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {locale === "mr" ? opt.labelMr : opt.labelEn}
              </option>
            ))}
          </SelectInput>
        </FormField>

        <FormField
          id="app-highest-education"
          label={dict.applicationForm.personalSection.highestEducationLabel}
          required
          hint={dict.applicationForm.personalSection.highestEducationHint}
          error={errorText(errors.highestEducation)}
        >
          <SelectInput
            id="app-highest-education"
            name="highestEducation"
            value={data.highestEducation}
            onChange={(event) =>
              onChange({ ...data, highestEducation: event.target.value })
            }
          >
            <option value="">
              {dict.applicationForm.common.selectOptionPlaceholder}
            </option>
            {EDUCATION_LEVEL_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {locale === "mr" ? opt.labelMr : opt.labelEn}
              </option>
            ))}
          </SelectInput>
        </FormField>

        <FormField
          id="app-dob"
          label={dict.applicationForm.personalSection.dobLabel}
          required
          hint={dict.applicationForm.personalSection.dobHint}
          error={errorText(errors.dateOfBirth)}
        >
          <TextInput
            id="app-dob"
            type="date"
            name="dateOfBirth"
            value={data.dateOfBirth}
            onChange={(event) =>
              onChange({ ...data, dateOfBirth: event.target.value })
            }
          />
        </FormField>

        <div>
          <FormField
            id="app-calculated-age"
            label={dict.applicationForm.personalSection.calculatedAgeLabel}
            hint={dict.applicationForm.personalSection.calculatedAgeHint}
          >
            <div
              id="app-calculated-age"
              className={styles.readonlyBox}
              aria-live="polite"
            >
              {ageDisplay}
            </div>
          </FormField>
        </div>

        <FormField
          id="app-mobile"
          label={dict.applicationForm.personalSection.mobileLabel}
          required
          hint={dict.applicationForm.personalSection.mobileHint}
          error={errorText(errors.mobileNumber)}
        >
          <TextInput
            id="app-mobile"
            type="tel"
            name="mobileNumber"
            inputMode="numeric"
            maxLength={10}
            value={data.mobileNumber}
            placeholder={dict.applicationForm.personalSection.mobilePlaceholder}
            autoComplete="off"
            onChange={(event) =>
              onChange({ ...data, mobileNumber: event.target.value })
            }
          />
        </FormField>

        <FormField
          id="app-email"
          label={dict.applicationForm.personalSection.emailLabel}
          hint={dict.applicationForm.personalSection.emailHint}
          error={errorText(errors.email)}
        >
          <TextInput
            id="app-email"
            type="email"
            name="email"
            value={data.email}
            placeholder="sample.applicant@example.invalid"
            autoComplete="off"
            onChange={(event) =>
              onChange({ ...data, email: event.target.value })
            }
          />
        </FormField>
      </div>
    </Card>
  );
}
