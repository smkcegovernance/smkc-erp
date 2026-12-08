"use client";

import { BackNavigation } from "@/components/common/BackNavigation";
import { Button } from "@/components/common/Button";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationForm.module.css";

interface ApplicationFormNavigationProps {
  courseSlug: string;
  activeStepIndex: number;
  totalSteps: number;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  dataMode?: "mock" | "external-api";
  isSubmitting?: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onSubmit?: () => void;
  onReset: () => void;
}

export function ApplicationFormNavigation({
  courseSlug,
  activeStepIndex,
  totalSteps,
  locale,
  dict,
  dataMode = "mock",
  isSubmitting = false,
  onPrevious,
  onNext,
  onSubmit,
  onReset,
}: ApplicationFormNavigationProps) {
  const isFirst = activeStepIndex === 0;
  const isLast = activeStepIndex === totalSteps - 1;

  return (
    <div className={styles.navFooterCard}>
      <div className={styles.navButtonGroup}>
        <Button
          variant="outline"
          disabled={isFirst || isSubmitting}
          onClick={onPrevious}
        >
          {dict.applicationForm.nav.previousButton}
        </Button>

        {!isLast ? (
          <Button variant="primary" disabled={isSubmitting} onClick={onNext}>
            {dict.applicationForm.nav.nextButton}
          </Button>
        ) : dataMode === "external-api" && onSubmit ? (
          <Button
            variant="primary"
            disabled={isSubmitting}
            onClick={onSubmit}
          >
            {isSubmitting
              ? dict.portalApi.submittingButton
              : dict.portalApi.submitApplicationButton}
          </Button>
        ) : null}
      </div>

      <div className={styles.navButtonGroup}>
        <BackNavigation
          href={`/courses/${courseSlug}`}
          fallbackHref="/apply"
          label={dict.applicationForm.nav.returnToCourseButton}
          locale={locale}
          variant="secondary"
        />
        <Button variant="outline" onClick={onReset}>
          {dict.applicationForm.resetButton}
        </Button>
      </div>
    </div>
  );
}
