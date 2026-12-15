"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/common/Button";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import {
  FormField,
  SelectInput,
  TextInput,
} from "@/components/common/FormControls";
import { getVerificationStatusConfig } from "@/config/scrutiny.config";
import {
  MAX_VERIFICATION_REMARK_LENGTH,
  getAllowedDocumentVerificationStatuses,
} from "@/lib/admin/scrutiny-logic";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import type {
  DocumentVerificationItem,
  VerificationStatusCode,
} from "@/types/scrutiny";
import styles from "./AdminPortal.module.css";
import { VerificationStatusBadge } from "./VerificationStatusBadge";

interface MockDocumentPreviewProps {
  item: DocumentVerificationItem;
  isEditable: boolean;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  onChangeStatus: (
    documentId: string,
    status: VerificationStatusCode,
    remarks: string
  ) => void;
  onClose: () => void;
}

export function MockDocumentPreview({
  item,
  isEditable,
  locale,
  dict,
  onChangeStatus,
  onClose,
}: MockDocumentPreviewProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const p = dict.adminPortal.scrutiny.documentPreview;
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  const allowedStatuses = getAllowedDocumentVerificationStatuses(
    item.requirementStatus
  );
  const docTitle = locale === "mr" ? item.titleMr : item.titleEn;
  const attachment = item.syntheticAttachment;

  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="mock-doc-preview-title"
    >
      <div className={styles.modalCard}>
        <div className={styles.modalHeader}>
          <div>
            <h2
              id="mock-doc-preview-title"
              style={{ margin: 0, fontSize: "var(--smkc-font-size-md)" }}
            >
              {docTitle}
            </h2>
            <span style={{ fontSize: "0.75rem", color: "var(--smkc-text-inverse-soft)" }}>
              {p.modalSubtitle}
            </span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            className={styles.exitLink}
            onClick={onClose}
          >
            {p.closePreviewButton}
          </button>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.syntheticPreviewSheet}>
            {item.downloadUrl && attachment ? (
              <>
                <iframe
                  title={attachment.fileName}
                  src={item.downloadUrl}
                  style={{
                    width: "100%",
                    minHeight: "520px",
                    border: 0,
                    background: "#fff",
                  }}
                />
                <a
                  href={item.downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  download={attachment.fileName}
                >
                  Download {attachment.fileName}
                </a>
              </>
            ) : (
              <>
                <span className={styles.previewWatermark}>{p.watermarkText}</span>

                <svg
                  width="72"
                  height="72"
                  viewBox="0 0 72 72"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="12"
                    y="8"
                    width="48"
                    height="56"
                    rx="6"
                    fill="#ffffff"
                    stroke="#be3426"
                    strokeWidth="2.5"
                  />
                  <line x1="22" y1="24" x2="50" y2="24" stroke="#d8b62d" strokeWidth="3" />
                  <line x1="22" y1="34" x2="50" y2="34" stroke="#9aa6b2" strokeWidth="2.5" />
                  <line x1="22" y1="43" x2="42" y2="43" stroke="#9aa6b2" strokeWidth="2.5" />
                  <line x1="22" y1="52" x2="36" y2="52" stroke="#d4dadf" strokeWidth="2.5" />
                </svg>
              </>
            )}

            {attachment ? (
              <>
                <strong style={{ color: "var(--smkc-text-primary)" }}>
                  {locale === "mr"
                    ? attachment.previewSummaryMr
                    : attachment.previewSummaryEn}
                </strong>
                <div
                  style={{
                    fontSize: "var(--smkc-font-size-xs)",
                    color: "var(--smkc-text-secondary)",
                    fontFamily: "monospace",
                  }}
                >
                  {attachment.fileName} ·{" "}
                  {numberFormatter.format(Math.round(attachment.sizeBytes / 1024))}{" "}
                  KB · {attachment.mimeType}
                </div>
                <span style={{ fontSize: "0.75rem", color: "var(--smkc-text-muted)" }}>
                  {locale === "mr" ? attachment.uploadedAtMr : attachment.uploadedAtEn}
                </span>
              </>
            ) : (
              <Alert variant="warning">{p.noAttachmentPlaceholderBody}</Alert>
            )}
          </div>

          <div className={styles.criterionHeaderRow}>
            <span style={{ fontSize: "var(--smkc-font-size-xs)", fontWeight: 700 }}>
              {p.currentStatusLabel}
            </span>
            <VerificationStatusBadge
              status={item.verificationStatus}
              locale={locale}
            />
          </div>

          <div className={styles.criterionControlsGrid}>
            <FormField
              id={`preview-doc-status-${item.documentId}`}
              label={dict.adminPortal.scrutiny.documents.verificationStatusLabel}
            >
              <SelectInput
                id={`preview-doc-status-${item.documentId}`}
                value={item.verificationStatus}
                disabled={!isEditable}
                onChange={(event) =>
                  onChangeStatus(
                    item.documentId,
                    event.target.value as VerificationStatusCode,
                    item.remarks
                  )
                }
              >
                {allowedStatuses.map((code) => {
                  const cfg = getVerificationStatusConfig(code);
                  return (
                    <option key={code} value={code}>
                      {locale === "mr" ? cfg.labelMr : cfg.labelEn}
                    </option>
                  );
                })}
              </SelectInput>
            </FormField>

            <div>
              <FormField
                id={`preview-doc-remark-${item.documentId}`}
                label={dict.adminPortal.scrutiny.documents.remarksLabel}
              >
                <TextInput
                  id={`preview-doc-remark-${item.documentId}`}
                  value={item.remarks}
                  maxLength={MAX_VERIFICATION_REMARK_LENGTH}
                  disabled={!isEditable}
                  placeholder={dict.adminPortal.scrutiny.eligibility.remarksPlaceholder}
                  onChange={(event) =>
                    onChangeStatus(
                      item.documentId,
                      item.verificationStatus,
                      event.target.value
                    )
                  }
                />
              </FormField>
              <p className={styles.remarkCounter}>
                {numberFormatter.format(item.remarks.length)} /{" "}
                {numberFormatter.format(MAX_VERIFICATION_REMARK_LENGTH)}
              </p>
            </div>
          </div>

          <div className={styles.scrutinyHeaderActions}>
            {!item.downloadUrl ? (
              <StatusBadge variant="pending">{p.noRealFileNotice}</StatusBadge>
            ) : null}
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <Button variant="outline" onClick={onClose}>
                {p.backToScrutinyButton}
              </Button>
              <Button variant="primary" onClick={onClose}>
                {p.closePreviewButton}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
