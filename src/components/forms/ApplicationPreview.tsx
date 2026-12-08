"use client";

import type { RefObject } from "react";
import Link from "next/link";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import ui from "@/components/common/ui.module.css";
import {
  EDUCATION_LEVEL_OPTIONS,
  GENDER_OPTIONS_WCD,
  RESIDENCE_PROOF_OPTIONS,
  SMKC_CITY_OPTIONS,
} from "@/config/application-form.config";
import type {
  ApplicationFormState,
  EligibilityQuestionItem,
} from "@/types/application-form";
import type { CourseDetailViewModel } from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { buildApplicationPreviewSummary } from "@/validations/application-form";
import styles from "./ApplicationForm.module.css";

interface ApplicationPreviewProps {
  course: CourseDetailViewModel;
  questions: readonly EligibilityQuestionItem[];
  state: ApplicationFormState;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onEditStep: (stepIndex: number) => void;
  dataMode?: "mock" | "external-api";
}

const EDUCATION_MAP = new Map(
  EDUCATION_LEVEL_OPTIONS.map((o) => [o.value, { mr: o.labelMr, en: o.labelEn }])
);
const CITY_MAP = new Map(
  SMKC_CITY_OPTIONS.map((o) => [o.value, { mr: o.labelMr, en: o.labelEn }])
);
const GENDER_MAP = new Map(
  GENDER_OPTIONS_WCD.map((o) => [o.value, { mr: o.labelMr, en: o.labelEn }])
);
const PROOF_MAP = new Map(
  RESIDENCE_PROOF_OPTIONS.map((o) => [o.value, { mr: o.labelMr, en: o.labelEn }])
);

export function ApplicationPreview({
  course,
  questions,
  state,
  locale,
  dict,
  headingRef,
  onEditStep,
  dataMode = "mock",
}: ApplicationPreviewProps) {
  const preview = buildApplicationPreviewSummary(
    course,
    questions,
    state,
    EDUCATION_MAP
  );

  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  const resolveOption = (
    map: ReadonlyMap<string, { mr: string; en: string }>,
    value: string
  ) => {
    const found = map.get(value);
    if (!found) return dict.applicationForm.previewSection.notProvided;
    return locale === "mr" ? found.mr : found.en;
  };

  return (
    <Card elevated>
      <div className={styles.sectionHeadingRow}>
        <div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className={styles.sectionHeading}
          >
            {dict.applicationForm.sections.previewTitle}
          </h2>
          <p className={styles.sectionSubtitle}>
            {dict.applicationForm.sections.previewSubtitle}
          </p>
        </div>
        <StatusBadge variant="pending">
          {dict.applicationForm.previewSection.readOnlyBadge}
        </StatusBadge>
      </div>

      <Alert variant="info">
        {dict.applicationForm.previewSection.noPersistenceNotice}
      </Alert>

      <div className={styles.previewSections}>
        {/* 1. Selected Course */}
        <section className={styles.previewBlock}>
          <div className={styles.previewBlockHeader}>
            <h3 className={styles.previewBlockTitle}>
              {dict.applicationForm.sections.courseInfoTitle}
            </h3>
            <Button variant="outline" onClick={() => onEditStep(0)}>
              {dict.applicationForm.previewSection.viewStepButton}
            </Button>
          </div>
          <dl className={styles.previewKvGrid}>
            <div className={styles.previewKvItem}>
              <dt>{dict.applicationForm.courseSection.courseNameLabel}</dt>
              <dd lang="en">{preview.courseName}</dd>
            </div>
            <div className={styles.previewKvItem}>
              <dt>{dict.courseDetail.courseCodeLabel}</dt>
              <dd>{preview.courseCode}</dd>
            </div>
            <div className={styles.previewKvItem}>
              <dt>{dict.courseDetail.durationLabel}</dt>
              <dd>{locale === "mr" ? preview.durationMr : preview.durationEn}</dd>
            </div>
            <div className={styles.previewKvItem}>
              <dt>{dict.courseDetail.capacityLabel}</dt>
              <dd>
                {numberFormatter.format(preview.seatCapacity)}{" "}
                {dict.catalogue.card.seatsUnit}
              </dd>
            </div>
          </dl>
        </section>

        {/* 2. Personal Information */}
        <section className={styles.previewBlock}>
          <div className={styles.previewBlockHeader}>
            <h3 className={styles.previewBlockTitle}>
              {dict.applicationForm.sections.personalInfoTitle}
            </h3>
            <Button variant="outline" onClick={() => onEditStep(1)}>
              {dict.applicationForm.previewSection.editSectionButton}
            </Button>
          </div>
          <dl className={styles.previewKvGrid}>
            <div className={styles.previewKvItem}>
              <dt>{dict.applicationForm.personalSection.fullNameLabel}</dt>
              <dd>
                {preview.personal.fullName ||
                  dict.applicationForm.previewSection.notProvided}
              </dd>
            </div>
            <div className={styles.previewKvItem}>
              <dt>{dict.applicationForm.personalSection.genderLabel}</dt>
              <dd>{resolveOption(GENDER_MAP, preview.personal.gender)}</dd>
            </div>
            <div className={styles.previewKvItem}>
              <dt>{dict.applicationForm.personalSection.dobLabel}</dt>
              <dd>
                {preview.personal.dateOfBirth ||
                  dict.applicationForm.previewSection.notProvided}
              </dd>
            </div>
            <div className={styles.previewKvItem}>
              <dt>{dict.applicationForm.personalSection.calculatedAgeLabel}</dt>
              <dd>
                {preview.calculatedAgeYears !== null
                  ? `${numberFormatter.format(preview.calculatedAgeYears)} ${dict.applicationForm.personalSection.yearsUnit}`
                  : dict.applicationForm.previewSection.notProvided}
              </dd>
            </div>
            <div className={styles.previewKvItem}>
              <dt>{dict.applicationForm.personalSection.mobileLabel}</dt>
              <dd>
                {preview.personal.mobileNumber ||
                  dict.applicationForm.previewSection.notProvided}
              </dd>
            </div>
            <div className={styles.previewKvItem}>
              <dt>{dict.applicationForm.personalSection.emailLabel}</dt>
              <dd>
                {preview.personal.email ||
                  dict.applicationForm.previewSection.notProvided}
              </dd>
            </div>
            <div className={styles.previewKvItem}>
              <dt>
                {dict.applicationForm.personalSection.highestEducationLabel}
              </dt>
              <dd>
                {resolveOption(
                  EDUCATION_MAP,
                  preview.personal.highestEducation
                )}
              </dd>
            </div>
          </dl>
        </section>

        {/* 3. Residential Information */}
        <section className={styles.previewBlock}>
          <div className={styles.previewBlockHeader}>
            <h3 className={styles.previewBlockTitle}>
              {dict.applicationForm.sections.residentialInfoTitle}
            </h3>
            <Button variant="outline" onClick={() => onEditStep(2)}>
              {dict.applicationForm.previewSection.editSectionButton}
            </Button>
          </div>
          <dl className={styles.previewKvGrid}>
            <div className={styles.previewKvItem}>
              <dt>{dict.applicationForm.residentialSection.cityLabel}</dt>
              <dd>{resolveOption(CITY_MAP, preview.residential.city)}</dd>
            </div>
            <div className={styles.previewKvItem}>
              <dt>{dict.applicationForm.residentialSection.proofTypeLabel}</dt>
              <dd>
                {resolveOption(
                  PROOF_MAP,
                  preview.residential.residenceProofType
                )}
              </dd>
            </div>
            <div className={styles.previewKvItem}>
              <dt>{dict.applicationForm.residentialSection.addressLabel}</dt>
              <dd>
                {preview.residential.addressLine ||
                  dict.applicationForm.previewSection.notProvided}
              </dd>
            </div>
            <div className={styles.previewKvItem}>
              <dt>{dict.applicationForm.residentialSection.wardLabel}</dt>
              <dd>
                {preview.residential.wardNumber ||
                  dict.applicationForm.previewSection.notProvided}
              </dd>
            </div>
            <div className={styles.previewKvItem}>
              <dt>{dict.applicationForm.residentialSection.pinLabel}</dt>
              <dd>
                {preview.residential.pinCode ||
                  dict.applicationForm.previewSection.notProvided}
              </dd>
            </div>
          </dl>
        </section>

        {/* 4. Eligibility Responses */}
        <section className={styles.previewBlock}>
          <div className={styles.previewBlockHeader}>
            <h3 className={styles.previewBlockTitle}>
              {dict.applicationForm.sections.courseEligibilityTitle}
            </h3>
            <Button variant="outline" onClick={() => onEditStep(3)}>
              {dict.applicationForm.previewSection.editSectionButton}
            </Button>
          </div>
          <ul className={styles.previewTableList}>
            {preview.eligibilityRows.map((row) => (
              <li key={row.criterionId} className={styles.previewTableRow}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <span className={styles.criterionRefTag}>
                    {row.criterionId}
                  </span>{" "}
                  <span lang="mr">{row.sourceTextMr}</span>
                </div>
                <StatusBadge variant="info">
                  {locale === "mr"
                    ? row.answerDisplayMr
                    : row.answerDisplayEn}
                </StatusBadge>
              </li>
            ))}
          </ul>
        </section>

        {/* 5. Documents & Declaration */}
        <section className={styles.previewBlock}>
          <div className={styles.previewBlockHeader}>
            <h3 className={styles.previewBlockTitle}>
              {dict.applicationForm.sections.documentRequirementsTitle}
            </h3>
            <Button variant="outline" onClick={() => onEditStep(4)}>
              {dict.applicationForm.previewSection.editSectionButton}
            </Button>
          </div>
          <ul className={styles.previewTableList}>
            {preview.documentRows.map((doc) => (
              <li key={doc.id} className={styles.previewTableRow}>
                <span>{locale === "mr" ? doc.titleMr : doc.titleEn}</span>
                {doc.attachment ? (
                  <StatusBadge variant="open">
                    {doc.attachment.fileName} ({doc.attachment.fileSizeLabel})
                  </StatusBadge>
                ) : (
                  <StatusBadge variant="info">
                    {dict.applicationForm.documentSection.noAttachmentStatus}
                  </StatusBadge>
                )}
              </li>
            ))}
          </ul>

          <div className={styles.previewTableRow}>
            <strong>
              {dict.applicationForm.previewSection.declarationStatusLabel}
            </strong>
            <StatusBadge
              variant={preview.declarationAccepted ? "open" : "closed"}
            >
              {preview.declarationAccepted
                ? dict.applicationForm.previewSection.declarationAcknowledged
                : dict.applicationForm.previewSection.declarationPending}
            </StatusBadge>
          </div>
        </section>
      </div>

      {dataMode === "mock" ? (
        <div className={styles.finalSubmitPanel}>
          <Alert variant="warning">
            {dict.applicationForm.previewSection.submitDisabledNotice}
          </Alert>
          <div className={styles.navButtonGroup}>
            <Button variant="primary" disabled aria-disabled="true">
              {dict.applicationForm.previewSection.submitDisabledButton}
            </Button>
            <Link
              href={`/application/success?course=${course.slug}&lang=${locale}`}
              className={`${ui.btn} ${ui.btnOutline}`}
            >
              {dict.applicationAck.previewSampleAckButton}
            </Link>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
