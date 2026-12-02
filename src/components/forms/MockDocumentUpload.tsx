"use client";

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
  onAttachMock,
  onRemoveMock,
}: MockDocumentUploadProps) {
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
        {!attachment ? (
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
    </div>
  );
}
