"use client";

import type { FormSectionId } from "@/types/application-form";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationForm.module.css";

export interface StepDescriptor {
  id: FormSectionId;
  title: string;
}

interface ApplicationStepperProps {
  steps: readonly StepDescriptor[];
  activeStepIndex: number;
  completedStepIndexes: ReadonlySet<number>;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  onSelectStep: (stepIndex: number) => void;
}

export function ApplicationStepper({
  steps,
  activeStepIndex,
  completedStepIndexes,
  locale,
  dict,
  onSelectStep,
}: ApplicationStepperProps) {
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );
  const totalSteps = steps.length;
  const activeStepNumber = activeStepIndex + 1;
  const progressPercent = Math.round((activeStepNumber / totalSteps) * 100);

  return (
    <nav
      className={styles.stepperCard}
      aria-label={dict.applicationForm.stepperAriaLabel}
    >
      <div className={styles.progressHeader}>
        <p className={styles.progressText}>
          {dict.applicationForm.stepPrefix}{" "}
          {numberFormatter.format(activeStepNumber)}{" "}
          {dict.applicationForm.ofLabel}{" "}
          {numberFormatter.format(totalSteps)}:{" "}
          {steps[activeStepIndex]?.title ?? ""}
        </p>
        <span className={styles.policyTag}>
          {numberFormatter.format(progressPercent)}%
        </span>
      </div>

      <div
        className={styles.progressTrack}
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={totalSteps}
        aria-valuenow={activeStepNumber}
      >
        <div
          className={styles.progressFill}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <ol className={styles.stepperList}>
        {steps.map((step, idx) => {
          const isActive = idx === activeStepIndex;
          const isCompleted = completedStepIndexes.has(idx) && !isActive;

          const buttonClass = [
            styles.stepButton,
            isActive ? styles.stepButtonActive : "",
            isCompleted ? styles.stepButtonCompleted : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <li key={step.id}>
              <button
                type="button"
                className={buttonClass}
                aria-current={isActive ? "step" : undefined}
                onClick={() => onSelectStep(idx)}
              >
                <span className={styles.stepNumber}>
                  {isCompleted ? "✓" : numberFormatter.format(idx + 1)}
                </span>
                <span className={styles.stepTitle}>{step.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
