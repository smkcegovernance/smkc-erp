"use client";

import { useState } from "react";
import { Button } from "@/components/common/Button";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { ApplicationStatusBadge } from "@/components/public/ApplicationStatusBadge";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import type { AdminScrutinyRecord } from "@/types/scrutiny";
import { DecisionConfirmationDialog } from "./DecisionConfirmationDialog";

interface ApplicationDecisionPanelProps {
  record: AdminScrutinyRecord;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  onStartScrutiny: () => void;
  onAccept: () => void;
  onReject: (reason: string) => void;
}

export function ApplicationDecisionPanel({
  record,
  locale,
  dict,
  onStartScrutiny,
  onAccept,
  onReject,
}: ApplicationDecisionPanelProps) {
  const [dialogAction, setDialogAction] = useState<"ACCEPT" | "REJECT" | null>(
    null
  );
  const d = dict.adminPortal.scrutiny.decision;
  const currentStatus = record.tracking.status;
  const isFinalized =
    currentStatus === "ACCEPTED" || currentStatus === "REJECTED";
  const rejectionReason =
    locale === "mr"
      ? record.tracking.rejectionReasonMr
      : record.tracking.rejectionReasonEn;

  return (
    <Card elevated>
      <CardHeader
        title={dict.adminPortal.scrutiny.sections.finalDecisionTitle}
        badge={<ApplicationStatusBadge status={currentStatus} locale={locale} />}
      />

      {currentStatus === "SUBMITTED" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--smkc-space-3)" }}>
          <Alert variant="info">{d.submittedPromptBody}</Alert>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
            <Button variant="primary" onClick={onStartScrutiny}>
              {d.startScrutinyButton}
            </Button>
            <StatusBadge variant="pending">{d.syntheticActionBadge}</StatusBadge>
          </div>
        </div>
      ) : null}

      {currentStatus === "UNDER_REVIEW" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--smkc-space-3)" }}>
          <Alert variant="warning">{d.underReviewPromptBody}</Alert>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
            <Button variant="primary" onClick={() => setDialogAction("ACCEPT")}>
              {d.acceptApplicationButton}
            </Button>
            <Button variant="outline" onClick={() => setDialogAction("REJECT")}>
              {d.rejectApplicationButton}
            </Button>
          </div>
        </div>
      ) : null}

      {isFinalized ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--smkc-space-3)" }}>
          <Alert
            variant={currentStatus === "ACCEPTED" ? "success" : "error"}
            title={d.finalizedReadOnlyTitle}
          >
            {currentStatus === "ACCEPTED"
              ? d.finalizedAcceptedBody
              : d.finalizedRejectedBody}
          </Alert>

          {currentStatus === "REJECTED" && rejectionReason ? (
            <Alert
              variant="error"
              title={dict.adminPortal.applications.summaryRejectionTitle}
            >
              {rejectionReason}
            </Alert>
          ) : null}

          <p
            style={{
              margin: 0,
              fontSize: "var(--smkc-font-size-xs)",
              color: "var(--smkc-text-muted)",
            }}
          >
            {d.noReopenNote}
          </p>
        </div>
      ) : null}

      {dialogAction ? (
        <DecisionConfirmationDialog
          actionType={dialogAction}
          record={record}
          locale={locale}
          dict={dict}
          onCancel={() => setDialogAction(null)}
          onConfirmAccept={() => {
            onAccept();
            setDialogAction(null);
          }}
          onConfirmReject={(reason) => {
            onReject(reason);
            setDialogAction(null);
          }}
        />
      ) : null}
    </Card>
  );
}
