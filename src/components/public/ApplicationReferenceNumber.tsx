"use client";

import { useState } from "react";
import { Button } from "@/components/common/Button";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationFlows.module.css";

interface ApplicationReferenceNumberProps {
  referenceNumber: string;
  patternNoteMr: string;
  patternNoteEn: string;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function ApplicationReferenceNumber({
  referenceNumber,
  patternNoteMr,
  patternNoteEn,
  locale,
  dict,
}: ApplicationReferenceNumberProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(referenceNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={styles.referenceCard}>
      <span
        style={{
          fontSize: "0.75rem",
          fontWeight: 600,
          color: "var(--smkc-text-muted)",
        }}
      >
        {dict.applicationAck.referenceLabel}
      </span>

      <div className={styles.referenceRow}>
        <code className={styles.referenceCode}>{referenceNumber}</code>

        <div className={styles.noPrint}>
          <Button variant="outline" onClick={handleCopy}>
            {copied
              ? dict.applicationAck.copiedButton
              : dict.applicationAck.copyReferenceButton}
          </Button>
        </div>
      </div>

      <p
        style={{
          margin: 0,
          fontSize: "0.75rem",
          color: "var(--smkc-text-secondary)",
        }}
      >
        {locale === "mr" ? patternNoteMr : patternNoteEn}
      </p>
    </div>
  );
}
