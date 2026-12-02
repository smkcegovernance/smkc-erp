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
  onPrevious: () => void;
  onNext: () => void;
  onReset: () => void;
}

export function ApplicationFormNavigation({
  courseSlug,
  activeStepIndex,
  totalSteps,
  locale,
  dict,
  onPrevious,
  onNext,
  onReset,
}: ApplicationFormNavigationProps) {
  const isFirst = activeStepIndex === 0;
  const isLast = activeStepIndex === totalSteps - 1;

  return (
    <div className={styles.navFooterCard}>
      <div className={styles.navButtonGroup}>
        <Button
          variant="outline"
          disabled={isFirst}
          onClick={onPrevious}
        >
          {dict.applicationForm.nav.previousButton}
        </Button>

        {!isLast ? (
          <Button variant="primary" onClick={onNext}>
            {dict.applicationForm.nav.nextButton}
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
