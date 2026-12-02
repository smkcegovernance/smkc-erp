"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import {
  computeScrutinySummary,
  validateRejectionReason,
} from "@/lib/admin/scrutiny-logic";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import type { AdminScrutinyRecord } from "@/types/scrutiny";
import styles from "./AdminPortal.module.css";
import { RejectionReasonForm } from "./RejectionReasonForm";

interface DecisionConfirmationDialogProps {
  actionType: "ACCEPT" | "REJECT";
  record: AdminScrutinyRecord;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  onCancel: () => void;
  onConfirmAccept: () => void;
  onConfirmReject: (reason: string) => void;
}

export function DecisionConfirmationDialog({
  actionType,
  record,
  locale,
  dict,
  onCancel,
  onConfirmAccept,
  onConfirmReject,
}: DecisionConfirmationDialogProps) {
  const [rejectionReason, setRejectionReason] = useState("");
  const [triedRejectSubmit, setTriedRejectSubmit] = useState(false);
  const cancelButtonRef = useRef<HTMLButtonElement | null>(null);

  const d = dict.adminPortal.scrutiny.decision;
  const summary = computeScrutinySummary(record);
  const reasonCheck = validateRejectionReason(rejectionReason);
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    cancelButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCancel();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [onCancel]);

  const isReject = actionType === "REJECT";
  const pendingOrDiscrepancyTotal = summary.outstandingCount;

  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="decision-dialog-title"
    >
      <div className={styles.modalCard}>
        <div className={styles.modalHeader}>
          <div>
            <h2
              id="decision-dialog-title"
              style={{ margin: 0, fontSize: "var(--smkc-font-size-md)" }}
            >
              {isReject ? d.rejectDialogTitle : d.acceptDialogTitle}
            </h2>
            <span style={{ fontSize: "0.75rem", color: "var(--smkc-text-inverse-soft)" }}>
              {record.tracking.applicationNumber} · {record.tracking.courseName}
            </span>
          </div>

          <button
            ref={cancelButtonRef}
            type="button"
            className={styles.exitLink}
            onClick={onCancel}
          >
            {d.cancelButton}
          </button>
        </div>

        <div className={styles.modalBody}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
            <StatusBadge variant="pending">{d.syntheticActionBadge}</StatusBadge>
            <span style={{ fontSize: "var(--smkc-font-size-xs)", color: "var(--smkc-text-secondary)" }}>
              {d.temporarySessionOnlyNote}
            </span>
          </div>

          <Alert variant={pendingOrDiscrepancyTotal > 0 ? "warning" : "info"}>
            {isReject
              ? d.rejectSummaryNotice
              : pendingOrDiscrepancyTotal > 0
                ? `${d.acceptOutstandingWarningPrefix} ${numberFormatter.format(pendingOrDiscrepancyTotal)} ${d.acceptOutstandingWarningSuffix}`
                : d.acceptCleanSummaryNotice}
          </Alert>

          <dl className={styles.summaryKvGrid}>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.scrutiny.summary.verifiedCriteria}</dt>
              <dd>
                {numberFormatter.format(summary.verifiedCriteria)} /{" "}
                {numberFormatter.format(summary.totalApplicableCriteria)}
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.scrutiny.summary.verifiedDocuments}</dt>
              <dd>
                {numberFormatter.format(summary.verifiedDocuments)} /{" "}
                {numberFormatter.format(summary.applicableDocuments)}
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.scrutiny.summary.pendingCriteria}</dt>
              <dd>
                {numberFormatter.format(
                  summary.pendingCriteria + summary.pendingDocuments
                )}
              </dd>
            </div>
          </dl>

          {!isReject ? (
            <p
              style={{
                margin: 0,
                fontSize: "var(--smkc-font-size-xs)",
                color: "var(--smkc-text-secondary)",
              }}
            >
              {d.provisionalAcceptancePolicyNote}
            </p>
          ) : (
            <RejectionReasonForm
              reason={rejectionReason}
              showValidation={triedRejectSubmit}
              dict={dict}
              onChangeReason={(next) => {
                setRejectionReason(next);
                if (triedRejectSubmit && validateRejectionReason(next).isValid) {
                  setTriedRejectSubmit(false);
                }
              }}
            />
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              flexWrap: "wrap",
              gap: "0.75rem",
              paddingTop: "var(--smkc-space-2)",
            }}
          >
            <Button variant="outline" onClick={onCancel}>
              {d.cancelButton}
            </Button>

            {isReject ? (
              <Button
                variant="primary"
                disabled={!reasonCheck.isValid}
                onClick={() => {
                  if (!reasonCheck.isValid) {
                    setTriedRejectSubmit(true);
                    return;
                  }
                  onConfirmReject(reasonCheck.trimmed);
                }}
              >
                {d.confirmRejectButton}
              </Button>
            ) : (
              <Button variant="primary" onClick={onConfirmAccept}>
                {d.confirmAcceptButton}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
