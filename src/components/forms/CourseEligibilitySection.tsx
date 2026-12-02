"use client";

import type { RefObject } from "react";
import { Card } from "@/components/common/Card";
import { Alert, StatusBadge, type StatusVariant } from "@/components/common/Feedback";
import {
  ChoiceInput,
  SelectInput,
} from "@/components/common/FormControls";
import { EDUCATION_LEVEL_OPTIONS } from "@/config/application-form.config";
import type {
  EligibilityAnswerEntry,
  EligibilityQuestionItem,
  ValidationErrorKey,
} from "@/types/application-form";
import type { CourseDetailViewModel } from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationForm.module.css";

interface CourseEligibilitySectionProps {
  course: CourseDetailViewModel;
  questions: readonly EligibilityQuestionItem[];
  responses: Record<string, EligibilityAnswerEntry>;
  errors: Record<string, ValidationErrorKey>;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onChangeResponse: (
    criterionId: string,
    entry: EligibilityAnswerEntry
  ) => void;
}

function getCriterionBadge(
  question: EligibilityQuestionItem,
  dict: TranslationDictionary
): { label: string; variant: StatusVariant } {
  if (question.requirementClassification === "required_aavashyak") {
    return { label: dict.catalogue.card.requiredBadge, variant: "closed" };
  }
  if (question.requirementClassification === "expected_apekshit") {
    return { label: dict.catalogue.card.expectedBadge, variant: "pending" };
  }
  return { label: dict.courseDetail.generalCriterionBadge, variant: "info" };
}

export function CourseEligibilitySection({
  course,
  questions,
  responses,
  errors,
  locale,
  dict,
  headingRef,
  onChangeResponse,
}: CourseEligibilitySectionProps) {
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  return (
    <Card elevated>
      <div className={styles.sectionHeadingRow}>
        <div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className={styles.sectionHeading}
          >
            {dict.applicationForm.sections.courseEligibilityTitle}
          </h2>
          <p className={styles.sectionSubtitle}>
            {dict.applicationForm.sections.courseEligibilitySubtitle}
          </p>
        </div>
        <StatusBadge variant="info">
          {numberFormatter.format(questions.length)}{" "}
          {dict.courseDetail.criteriaCountUnit}
        </StatusBadge>
      </div>

      <Alert variant="info">
        {dict.applicationForm.eligibilitySection.informationalOnlyNotice}
      </Alert>

      <div className={styles.questionList}>
        {questions.map((question) => {
          const badge = getCriterionBadge(question, dict);
          const current = responses[question.criterionId] ?? { answer: "" };
          const questionError = errors[question.criterionId];
          const eduError = errors[`${question.criterionId}-edu`];

          return (
            <fieldset
              key={question.criterionId}
              className={styles.questionCard}
              style={{ margin: 0 }}
            >
              <div className={styles.questionTop}>
                <div className={styles.criterionBadgeCluster}>
                  <span className={styles.criterionRefTag}>
                    {question.criterionId}
                  </span>
                  <StatusBadge variant={badge.variant}>
                    {badge.label}
                  </StatusBadge>
                </div>

                {question.requirementClassification === "expected_apekshit" ? (
                  <span className={styles.policyTag}>
                    {dict.applicationForm.eligibilitySection.expectedNotMandatoryTag}
                  </span>
                ) : question.requirementClassification === "desirable_statement" ? (
                  <span className={styles.policyTag}>
                    {dict.applicationForm.eligibilitySection.desirableNotRejectionTag}
                  </span>
                ) : null}
              </div>

              <p className={styles.sourceMarathiQuote} lang="mr">
                {question.textMr}
              </p>

              {locale === "en" ? (
                <p className={styles.sourceEnglishQuote} lang="en">
                  {question.textEn} ({dict.catalogue.card.translationReviewNote})
                </p>
              ) : null}

              <legend
                style={{
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  marginBottom: "0.25rem",
                  padding: 0,
                }}
              >
                {locale === "mr" ? question.promptMr : question.promptEn}
              </legend>

              {question.responseType === "education_level" ? (
                <div className={styles.fieldsGrid}>
                  <div>
                    <div className={styles.radioOptionsRow}>
                      <ChoiceInput
                        choiceType="radio"
                        name={`radio-${question.criterionId}`}
                        value="yes"
                        checked={current.answer === "yes"}
                        label={dict.applicationForm.common.yesLabel}
                        onChange={() =>
                          onChangeResponse(question.criterionId, {
                            ...current,
                            answer: "yes",
                          })
                        }
                      />
                      <ChoiceInput
                        choiceType="radio"
                        name={`radio-${question.criterionId}`}
                        value="no"
                        checked={current.answer === "no"}
                        label={dict.applicationForm.common.noLabel}
                        onChange={() =>
                          onChangeResponse(question.criterionId, {
                            answer: "no",
                            selectedEducation: current.selectedEducation,
                          })
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={`edu-select-${question.criterionId}`}
                      className={styles.infoLabel}
                      style={{ marginBottom: "0.25rem" }}
                    >
                      {dict.applicationForm.eligibilitySection.selectEducationLabel}
                    </label>
                    <SelectInput
                      id={`edu-select-${question.criterionId}`}
                      value={current.selectedEducation ?? ""}
                      onChange={(event) =>
                        onChangeResponse(question.criterionId, {
                          answer: current.answer || "yes",
                          selectedEducation: event.target.value,
                        })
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
                  </div>
                </div>
              ) : question.responseType === "acknowledgement" ? (
                <ChoiceInput
                  choiceType="checkbox"
                  checked={current.answer === "acknowledged"}
                  label={dict.applicationForm.eligibilitySection.acknowledgeLabel}
                  onChange={(event) =>
                    onChangeResponse(question.criterionId, {
                      answer: event.target.checked ? "acknowledged" : "",
                    })
                  }
                />
              ) : (
                <div className={styles.radioOptionsRow}>
                  <ChoiceInput
                    choiceType="radio"
                    name={`radio-${question.criterionId}`}
                    value="yes"
                    checked={current.answer === "yes"}
                    label={dict.applicationForm.common.yesLabel}
                    onChange={() =>
                      onChangeResponse(question.criterionId, { answer: "yes" })
                    }
                  />
                  <ChoiceInput
                    choiceType="radio"
                    name={`radio-${question.criterionId}`}
                    value="no"
                    checked={current.answer === "no"}
                    label={dict.applicationForm.common.noLabel}
                    onChange={() =>
                      onChangeResponse(question.criterionId, { answer: "no" })
                    }
                  />
                </div>
              )}

              {questionError ? (
                <p
                  role="alert"
                  style={{
                    margin: 0,
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    color: "var(--smkc-status-error-text)",
                  }}
                >
                  {dict.applicationForm.validationErrors[questionError]}
                </p>
              ) : null}

              {eduError ? (
                <p
                  role="alert"
                  style={{
                    margin: 0,
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    color: "var(--smkc-status-error-text)",
                  }}
                >
                  {dict.applicationForm.validationErrors[eduError]}
                </p>
              ) : null}
            </fieldset>
          );
        })}
      </div>

      {course.specialNotes.map((note) => (
        <aside
          key={note.order}
          className={styles.drivingLegalBox}
          aria-labelledby={`form-special-note-${note.order}`}
        >
          <div className={styles.questionTop}>
            <h3
              id={`form-special-note-${note.order}`}
              style={{
                margin: 0,
                fontSize: "1rem",
                fontWeight: 700,
                color: "var(--smkc-status-warning-text)",
              }}
            >
              {dict.courseDetail.specialNoteTitle} (
              {dict.catalogue.card.serialPrefix}
              {numberFormatter.format(note.order)})
            </h3>
            <StatusBadge variant="closed">
              {dict.catalogue.card.requiredBadge}
            </StatusBadge>
          </div>

          <p className={styles.sourceMarathiQuote} lang="mr">
            {note.textMr}
          </p>

          {locale === "en" ? (
            <p className={styles.sourceEnglishQuote} lang="en">
              {note.textEn} ({dict.catalogue.card.translationReviewNote})
            </p>
          ) : null}

          <p className={styles.sourceEnglishQuote}>
            {dict.applicationForm.eligibilitySection.drivingNoteSeparateNotice}
          </p>
        </aside>
      ))}
    </Card>
  );
}
