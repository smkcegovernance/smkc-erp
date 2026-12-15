"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { StatusBadge, type StatusVariant } from "@/components/common/Feedback";
import {
  MOCK_UPLOAD_POLICY,
  SYNTHETIC_SAMPLE_ATTACHMENTS,
} from "@/config/application-form.config";
import type { MockUploadedAttachment } from "@/types/application-form";
import type {
  DocumentRequirementStatus,
  PreliminaryDocumentItem,
} from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { createMockAttachmentRecord } from "@/validations/application-form";
import styles from "./ApplicationForm.module.css";

interface MockDocumentUploadProps {
  doc: PreliminaryDocumentItem;
  attachment: MockUploadedAttachment | undefined;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  dataMode: "mock" | "external-api";
  onUploadDocument: (
    docId: string,
    file: File
  ) => Promise<MockUploadedAttachment>;
  onAttachMock: (docId: string, record: MockUploadedAttachment) => void;
  onRemoveMock: (docId: string) => void;
}

function getDocBadge(
  status: DocumentRequirementStatus,
  dict: TranslationDictionary
): { label: string; variant: StatusVariant } {
  switch (status) {
    case "proposed_mandatory":
      return {
        label: dict.courseDetail.docStatusProposedMandatory,
        variant: "closed",
      };
    case "optional":
      return { label: dict.courseDetail.docStatusOptional, variant: "info" };
    case "conditional":
      return { label: dict.courseDetail.docStatusConditional, variant: "info" };
    case "pending_confirmation":
      return {
        label: dict.courseDetail.docStatusPendingConfirmation,
        variant: "pending",
      };
  }
}

export function MockDocumentUpload({
  doc,
  attachment,
  locale,
  dict,
  dataMode,
  onUploadDocument,
  onAttachMock,
  onRemoveMock,
}: MockDocumentUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const badge = getDocBadge(doc.status, dict);
  const title = locale === "mr" ? doc.titleMr : doc.titleEn;
  const description = locale === "mr" ? doc.descriptionMr : doc.descriptionEn;
  const alternatives = locale === "mr" ? doc.alternativesMr : doc.alternativesEn;
  const sampleFixture = SYNTHETIC_SAMPLE_ATTACHMENTS[doc.id] ?? {
    fileName: `demo-${doc.id}.pdf`,
    sizeBytes: 204800,
    mimeType: "application/pdf",
  };

  return (
    <div className={styles.docUploadCard}>
      <div className={styles.docHeaderRow}>
        <p className={styles.docTitle}>{title}</p>
        <StatusBadge variant={badge.variant}>{badge.label}</StatusBadge>
      </div>

      <p className={styles.sourceEnglishQuote}>{description}</p>

      {alternatives && alternatives.length > 0 ? (
        <ul
          style={{
            margin: 0,
            paddingInlineStart: "1.25rem",
            fontSize: "0.75rem",
            color: "var(--smkc-text-primary)",
          }}
        >
          {alternatives.map((alt) => (
            <li key={alt}>{alt}</li>
          ))}
        </ul>
      ) : null}

      {doc.isDynamicEducationProof ? (
        <p className={styles.policyTag}>
          {dict.courseDetail.higherQualificationNote}
        </p>
      ) : null}

      {attachment ? (
        <div className={styles.docMetaBox} role="status">
          <strong>{dict.applicationForm.documentSection.mockAttachedStatus}</strong>
          <span>
            {dict.applicationForm.documentSection.fileNameLabel}:{" "}
            {attachment.fileName}
          </span>
          <span>
            {dict.applicationForm.documentSection.fileSizeLabel}:{" "}
            {attachment.fileSizeLabel} ({attachment.mimeType})
          </span>
        </div>
      ) : (
        <p className={styles.sourceEnglishQuote}>
          {dict.applicationForm.documentSection.noAttachmentStatus} —{" "}
          {dict.applicationForm.documentSection.allowedFormatsLabel}:{" "}
          {MOCK_UPLOAD_POLICY.allowedExtensionsLabel} (
          {MOCK_UPLOAD_POLICY.maxFileSizeLabel})
        </p>
      )}

      <div className={styles.docActionRow}>
        {dataMode === "external-api" ? (
          <>
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              hidden
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                setIsUploading(true);
                setUploadError(null);
                try {
                  const record = await onUploadDocument(doc.id, file);
                  onAttachMock(doc.id, record);
                } catch (error) {
                  setUploadError(
                    error instanceof Error ? error.message : "Upload failed"
                  );
                } finally {
                  setIsUploading(false);
                }
              }}
            />
            <Button
              variant={attachment ? "secondary" : "outline"}
              disabled={isUploading}
              onClick={() =>
                attachment
                  ? onRemoveMock(doc.id)
                  : inputRef.current?.click()
              }
            >
              {isUploading
                ? "Uploading..."
                : attachment
                  ? dict.applicationForm.documentSection.removeSampleButton
                  : "Upload document"}
            </Button>
          </>
        ) : !attachment ? (
          <Button
            variant="outline"
            onClick={() =>
              onAttachMock(
                doc.id,
                createMockAttachmentRecord(doc.id, sampleFixture)
              )
            }
          >
            {dict.applicationForm.documentSection.attachSampleButton}
          </Button>
        ) : (
          <Button
            variant="secondary"
            onClick={() => onRemoveMock(doc.id)}
          >
            {dict.applicationForm.documentSection.removeSampleButton}
          </Button>
        )}
      </div>
      {uploadError ? (
        <p role="alert" style={{ color: "var(--smkc-danger, #b42318)" }}>
          {uploadError}
        </p>
      ) : null}
    </div>
  );
}
