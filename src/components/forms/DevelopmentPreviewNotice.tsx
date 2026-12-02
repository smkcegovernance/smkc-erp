"use client";

import { Button } from "@/components/common/Button";
import { StatusBadge } from "@/components/common/Feedback";
import type { TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationForm.module.css";

interface DevelopmentPreviewNoticeProps {
  dict: TranslationDictionary;
  onFillDemo: () => void;
  onReset: () => void;
}

export function DevelopmentPreviewNotice({
  dict,
  onFillDemo,
  onReset,
}: DevelopmentPreviewNoticeProps) {
  return (
    <section
      className={styles.devBanner}
      aria-labelledby="dev-preview-notice-title"
      role="region"
    >
      <div className={styles.devBannerHeader}>
        <h2 id="dev-preview-notice-title" className={styles.devBannerTitle}>
          {dict.applicationForm.devNoticeTitle}
        </h2>
        <StatusBadge variant="pending">
          {dict.applicationForm.devNoticeBadge}
        </StatusBadge>
      </div>

      <p className={styles.devBannerText}>
        {dict.applicationForm.devNoticeBody}
      </p>

      <div className={styles.devUtilityActions}>
        <Button variant="outline" onClick={onFillDemo}>
          {dict.applicationForm.fillDemoButton}
        </Button>
        <Button variant="secondary" onClick={onReset}>
          {dict.applicationForm.resetButton}
        </Button>
      </div>
    </section>
  );
}
