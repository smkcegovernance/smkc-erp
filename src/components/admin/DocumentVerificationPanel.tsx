"use client";

import { useState } from "react";
import { Button } from "@/components/common/Button";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { SelectInput, TextInput } from "@/components/common/FormControls";
import ui from "@/components/common/ui.module.css";
import { getVerificationStatusConfig } from "@/config/scrutiny.config";
import {
  MAX_VERIFICATION_REMARK_LENGTH,
  getAllowedDocumentVerificationStatuses,
} from "@/lib/admin/scrutiny-logic";
import type { DocumentRequirementStatus } from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import type {
  DocumentVerificationItem,
  VerificationStatusCode,
} from "@/types/scrutiny";
import { MockDocumentPreview } from "./MockDocumentPreview";
import { VerificationStatusBadge } from "./VerificationStatusBadge";

interface DocumentVerificationPanelProps {
  items: readonly DocumentVerificationItem[];
  isEditable: boolean;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  onChangeDocument: (
    documentId: string,
    status: VerificationStatusCode,
    remarks: string
  ) => void;
}

export function DocumentVerificationPanel({
  items,
  isEditable,
  locale,
  dict,
  onChangeDocument,
}: DocumentVerificationPanelProps) {
  const [previewDocId, setPreviewDocId] = useState<string | null>(null);
  const s = dict.adminPortal.scrutiny.documents;
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  function getCategoryLabel(
    category: DocumentVerificationItem["category"]
  ): string {
    switch (category) {
      case "identity_age":
        return dict.courseDetail.docGroupIdentityAge;
      case "education":
        return dict.courseDetail.docGroupEducation;
      case "residence":
        return dict.courseDetail.docGroupResidence;
      case "other":
        return dict.courseDetail.docGroupOther;
    }
  }

  function getRequirementBadge(req: DocumentRequirementStatus) {
    switch (req) {
      case "proposed_mandatory":
        return (
          <StatusBadge variant="closed">
            {dict.courseDetail.docStatusProposedMandatory}
          </StatusBadge>
        );
      case "optional":
        return (
          <StatusBadge variant="info">
            {dict.courseDetail.docStatusOptional}
          </StatusBadge>
        );
      case "conditional":
        return (
          <StatusBadge variant="info">
            {dict.courseDetail.docStatusConditional}
          </StatusBadge>
        );
      case "pending_confirmation":
        return (
          <StatusBadge variant="pending">
            {dict.courseDetail.docStatusPendingConfirmation}
          </StatusBadge>
        );
    }
  }

  const previewItem =
    items.find((entry) => entry.documentId === previewDocId) ?? null;

  return (
    <Card>
      <CardHeader
        title={dict.adminPortal.scrutiny.sections.documentVerificationTitle}
        badge={
          <StatusBadge variant="pending">
            {dict.courseDetail.documentsPendingBadge}
          </StatusBadge>
        }
      />

      <Alert variant="info">{dict.courseDetail.documentsDisclaimer}</Alert>

      <div className={ui.tableScroll} style={{ marginTop: "var(--smkc-space-4)" }}>
        <table className={ui.table}>
          <caption>{s.tableCaption}</caption>
          <thead>
            <tr>
              <th scope="col">{s.colDocument}</th>
              <th scope="col">{s.colCategory}</th>
              <th scope="col">{s.colRequirement}</th>
              <th scope="col">{s.colSyntheticFile}</th>
              <th scope="col">{s.colStatus}</th>
              <th scope="col">{s.colRemarks}</th>
              <th scope="col">{s.colPreview}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const allowedStatuses = getAllowedDocumentVerificationStatuses(
                item.requirementStatus
              );
              const title = locale === "mr" ? item.titleMr : item.titleEn;

              return (
                <tr key={item.documentId}>
                  <td>
                    <div style={{ fontWeight: 700, color: "var(--smkc-text-primary)" }}>
                      {title}
                    </div>
                    <div
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--smkc-text-secondary)",
                        marginTop: "2px",
                      }}
                    >
                      {item.isApplicable
                        ? s.applicableLabel
                        : s.conditionalNotSubmittedLabel}
                    </div>
                  </td>
                  <td>{getCategoryLabel(item.category)}</td>
                  <td>{getRequirementBadge(item.requirementStatus)}</td>
                  <td>
                    {item.syntheticAttachment ? (
                      <div>
                        <div style={{ fontFamily: "monospace", fontSize: "0.75rem" }}>
                          {item.syntheticAttachment.fileName}
                        </div>
                        <div style={{ fontSize: "0.7rem", color: "var(--smkc-text-muted)" }}>
                          {numberFormatter.format(
                            Math.round(item.syntheticAttachment.sizeBytes / 1024)
                          )}{" "}
                          KB
                        </div>
                      </div>
                    ) : (
                      <span style={{ fontSize: "0.75rem", color: "var(--smkc-text-muted)" }}>
                        {s.noAttachmentLabel}
                      </span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                      <VerificationStatusBadge
                        status={item.verificationStatus}
                        locale={locale}
                      />
                      <SelectInput
                        aria-label={`${title} — ${s.verificationStatusLabel}`}
                        value={item.verificationStatus}
                        disabled={!isEditable}
                        style={{ minWidth: "155px" }}
                        onChange={(event) =>
                          onChangeDocument(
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
                    </div>
                  </td>
                  <td>
                    <TextInput
                      aria-label={`${title} — ${s.remarksLabel}`}
                      value={item.remarks}
                      maxLength={MAX_VERIFICATION_REMARK_LENGTH}
                      disabled={!isEditable}
                      style={{ minWidth: "165px" }}
                      placeholder={dict.adminPortal.scrutiny.eligibility.remarksPlaceholder}
                      onChange={(event) =>
                        onChangeDocument(
                          item.documentId,
                          item.verificationStatus,
                          event.target.value
                        )
                      }
                    />
                  </td>
                  <td>
                    <Button
                      variant="outline"
                      onClick={() => setPreviewDocId(item.documentId)}
                      style={{
                        minHeight: "34px",
                        padding: "0.3rem 0.65rem",
                        fontSize: "0.75rem",
                      }}
                    >
                      {s.previewButton}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {previewItem ? (
        <MockDocumentPreview
          item={previewItem}
          isEditable={isEditable}
          locale={locale}
          dict={dict}
          onChangeStatus={onChangeDocument}
          onClose={() => setPreviewDocId(null)}
        />
      ) : null}
    </Card>
  );
}
