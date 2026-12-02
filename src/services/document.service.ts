import "server-only";
import { DOCUMENT_UPLOAD_POLICY_CONFIG } from "@/config/backend-policy.config";
import { BackendError } from "@/lib/backend/errors";
import type {
  ApplicationDocumentMetadataRecord,
  SubmitApplicationInput,
} from "@/types/backend";
import type { PreliminaryDocumentItem } from "@/types/course";

/**
 * Prepares server-side document metadata records and private storage references.
 *
 * - Never writes to `public/`.
 * - Actual binary file storage, antivirus scanning, and signed retrieval belong to Phase 3/4.
 */
export class DocumentService {
  buildDocumentMetadataRecords(
    applicationId: string,
    courseSlug: string,
    requirements: readonly PreliminaryDocumentItem[],
    submittedDocs: SubmitApplicationInput["documents"],
    submittedAtIso: string
  ): ApplicationDocumentMetadataRecord[] {
    const requirementMap = new Map(requirements.map((r) => [r.id, r]));
    const records: ApplicationDocumentMetadataRecord[] = [];

    for (const doc of submittedDocs) {
      const req = requirementMap.get(doc.documentRequirementId);
      if (!req) {
        throw new BackendError({
          code: "VALIDATION_FAILED",
          messageEn: `Unknown document requirement "${doc.documentRequirementId}" for course "${courseSlug}".`,
          messageMr: `अभ्यासक्रम "${courseSlug}" साठी अज्ञात दस्तऐवज आवश्यकता "${doc.documentRequirementId}".`,
        });
      }

      const isApplicable = doc.isApplicable ?? true;
      if (isApplicable) {
        if (
          !(DOCUMENT_UPLOAD_POLICY_CONFIG.allowedContentTypes as readonly string[]).includes(
            doc.contentType
          )
        ) {
          throw new BackendError({
            code: "VALIDATION_FAILED",
            messageEn: `Unsupported document content type "${doc.contentType}".`,
            messageMr: `असमर्थित दस्तऐवज फाईल प्रकार "${doc.contentType}".`,
          });
        }
        if (
          doc.fileSizeBytes < DOCUMENT_UPLOAD_POLICY_CONFIG.minFileSizeBytes ||
          doc.fileSizeBytes > DOCUMENT_UPLOAD_POLICY_CONFIG.maxFileSizeBytes
        ) {
          throw new BackendError({
            code: "VALIDATION_FAILED",
            messageEn: `Invalid document size (${doc.fileSizeBytes} bytes).`,
            messageMr: `अवैध दस्तऐवज आकार (${doc.fileSizeBytes} बाईट्स).`,
          });
        }
      }

      const sanitizedBase = doc.originalFileName.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storageReference = isApplicable
        ? `private-storage://synthetic/${courseSlug}/${applicationId}/${req.id}/${sanitizedBase}`
        : `private-storage://not-applicable/${applicationId}/${req.id}`;

      records.push({
        documentRecordId: `doc-${applicationId}-${req.id}`,
        applicationId,
        documentRequirementId: req.id,
        category: req.category,
        requirementStatus: req.status,
        originalFileName: doc.originalFileName,
        validatedContentType:
          doc.contentType as ApplicationDocumentMetadataRecord["validatedContentType"],
        fileSizeBytes: doc.fileSizeBytes,
        storageReference,
        isApplicable,
        verificationStatus: isApplicable ? "PENDING" : "NOT_APPLICABLE",
        uploadedAtIso: submittedAtIso,
      });
    }

    return records;
  }
}
