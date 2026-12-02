"use client";

import Link from "next/link";
import { BackNavigation } from "@/components/common/BackNavigation";
import { Button } from "@/components/common/Button";
import ui from "@/components/common/ui.module.css";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationFlows.module.css";

interface ReceiptActionsProps {
  linkedTrackingRef?: string;
  courseSlug: string;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function ReceiptActions({
  linkedTrackingRef,
  courseSlug,
  locale,
  dict,
}: ReceiptActionsProps) {
  const trackHref = linkedTrackingRef
    ? `/track-application?lang=${locale}&demoRef=${linkedTrackingRef}`
    : `/track-application?lang=${locale}`;

  return (
    <div className={styles.noPrint}>
      <div className={styles.actionRow}>
        <Button variant="primary" onClick={() => window.print()}>
          {dict.applicationAck.printButton}
        </Button>

        <Link href={trackHref} className={`${ui.btn} ${ui.btnOutline}`}>
          {dict.applicationAck.trackSampleButton}
        </Link>

        <BackNavigation
          href={`/courses/${courseSlug}`}
          fallbackHref="/apply"
          label={dict.applicationAck.backToCourseButton}
          locale={locale}
          variant="outline"
        />

        <Link
          href={`/?lang=${locale}`}
          className={`${ui.btn} ${ui.btnSecondary}`}
        >
          {dict.applicationAck.backToHomeButton}
        </Link>
      </div>
    </div>
  );
}
