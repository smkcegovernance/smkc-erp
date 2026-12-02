import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { DOCUMENT_UPLOAD_POLICY_CONFIG } from "@/config/backend-policy.config";
import { BackendError } from "@/lib/backend/errors";
import type {
  IMalwareScanner,
  IPrivateDocumentStorageAdapter,
  ISecurityAuditRepository,
} from "@/repositories/security-interfaces";
import type { AuthorizationService } from "@/services/authorization.service";
import type { ApplicationRecord } from "@/types/backend";
import type {
  AuthenticatedAdminContext,
  SecureDocumentStoredObject,
} from "@/types/security";

export function normalizeAndValidateDocumentFileName(rawName: string): string {
  const trimmed = rawName.trim();
  if (
    !trimmed ||
    trimmed.includes("..") ||
    trimmed.includes("/") ||
    trimmed.includes("\\") ||
    trimmed.includes("\0")
  ) {
    throw new BackendError({
      code: "VALIDATION_FAILED",
      messageEn: "Document filename contains unsafe path or traversal characters.",
      messageMr: "दस्तऐवजाच्या नावात असुरक्षित अक्षरे किंवा मार्ग घटक आहेत.",
    });
  }
  const normalized = trimmed.replace(/[^a-zA-Z0-9._-]/g, "_");
  if (normalized.length < 3 || normalized.length > 140) {
    throw new BackendError({
      code: "VALIDATION_FAILED",
      messageEn: "Invalid document filename length.",
      messageMr: "दस्तऐवजाच्या नावाची लांबी अवैध आहे.",
    });
  }
  return normalized;
}

export function detectDocumentMagicMimeType(
  bytes: Uint8Array
): "application/pdf" | "image/jpeg" | "image/png" | null {
  if (bytes.length >= 5) {
    const pdfMagic = String.fromCharCode(
      bytes[0]!,
      bytes[1]!,
      bytes[2]!,
      bytes[3]!,
      bytes[4]!
    );
    if (pdfMagic === "%PDF-") {
      return "application/pdf";
    }
  }
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  return null;
}

/**
 * Private document security service enforcing:
 * - Path traversal prevention and sanitized filenames
 * - Server-generated storage IDs outside `public/`
 * - Content magic-byte inspection (never trusting extension/client MIME alone)
 * - Malware scanning fail-closed quarantine checks
 * - Record-level `applications:view_documents` authorization + audit trail
 */
export class DocumentSecurityService {
  private readonly storage: IPrivateDocumentStorageAdapter;
  private readonly scanner: IMalwareScanner;
  private readonly authorization: AuthorizationService;
  private readonly securityAudit: ISecurityAuditRepository;

  constructor(
    storage: IPrivateDocumentStorageAdapter,
    scanner: IMalwareScanner,
    authorization: AuthorizationService,
    securityAudit: ISecurityAuditRepository
  ) {
    this.storage = storage;
    this.scanner = scanner;
    this.authorization = authorization;
    this.securityAudit = securityAudit;
  }

  async storeSyntheticDocument(input: {
    applicationId: string;
    documentRequirementId: string;
    originalFileName: string;
    declaredContentType: string;
    bytes: Uint8Array;
  }): Promise<SecureDocumentStoredObject> {
    const normalizedFileName = normalizeAndValidateDocumentFileName(
      input.originalFileName
    );

    if (
      input.bytes.byteLength < DOCUMENT_UPLOAD_POLICY_CONFIG.minFileSizeBytes ||
      input.bytes.byteLength > DOCUMENT_UPLOAD_POLICY_CONFIG.maxFileSizeBytes
    ) {
      throw new BackendError({
        code: "VALIDATION_FAILED",
        messageEn: "Document size is outside permitted bounds.",
        messageMr: "दस्तऐवजाचा आकार अनुज्ञेय मर्यादेबाहेर आहे.",
      });
    }

    const detectedType = detectDocumentMagicMimeType(input.bytes);
    if (!detectedType || detectedType !== input.declaredContentType) {
      throw new BackendError({
        code: "VALIDATION_FAILED",
        messageEn:
          "Document content signature does not match an approved PDF/JPG/PNG format.",
        messageMr: "दस्तऐवजाची सामग्री प्रमाणित PDF/JPG/PNG स्वरूपाशी जुळत नाही.",
      });
    }

    const scanResult = await this.scanner.scanBytes(input.bytes, detectedType);
    if (scanResult.status !== "CLEAN") {
      throw new BackendError({
        code: "VALIDATION_FAILED",
        httpStatus: 422,
        messageEn: `Document rejected by security scan (${scanResult.status}).`,
        messageMr: `सुरक्षा तपासणीत दस्तऐवज अस्वीकृत केला गेला (${scanResult.status}).`,
      });
    }

    const sha256Digest = createHash("sha256")
      .update(input.bytes)
      .digest("hex");

    const record: SecureDocumentStoredObject = {
      storageId: `priv-doc-${randomUUID()}`,
      applicationId: input.applicationId,
      documentRequirementId: input.documentRequirementId,
      normalizedFileName,
      detectedContentType: detectedType,
      fileSizeBytes: input.bytes.byteLength,
      sha256Digest,
      scanStatus: scanResult.status,
      storedAtIso: new Date().toISOString(),
      isSynthetic: true,
    };

    return this.storage.putObject(record, input.bytes);
  }

  async retrieveAuthorizedDocument(input: {
    context: AuthenticatedAdminContext | null | undefined;
    application: ApplicationRecord;
    programmeDepartmentCode: string;
    storageId: string;
  }): Promise<{ metadata: SecureDocumentStoredObject; bytes: Uint8Array }> {
    await this.authorization.authorizeApplicationRecordAccess(
      input.context,
      input.application,
      "applications:view_documents",
      input.programmeDepartmentCode
    );

    const stored = await this.storage.getObject(input.storageId);
    if (
      !stored ||
      stored.metadata.applicationId !== input.application.applicationId
    ) {
      throw new BackendError({
        code: "INVALID_APPLICATION_REFERENCE",
        httpStatus: 404,
        messageEn: "Requested document was not found for this application.",
        messageMr: "या अर्जासाठी विनंती केलेला दस्तऐवज आढळला नाही.",
      });
    }

    if (stored.metadata.scanStatus !== "CLEAN") {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 403,
        messageEn: "Quarantined or unscanned documents cannot be retrieved.",
        messageMr: "अलगीकरण केलेल्या किंवा न तपासलेल्या दस्तऐवजास प्रवेश नाकारला आहे.",
      });
    }

    await this.securityAudit.append({
      eventId: `sec-${randomUUID()}`,
      eventType: "DOCUMENT_ACCESSED",
      actorId: input.context!.actor.actorId,
      userId: input.context!.user.userId,
      sessionId: input.context!.session.sessionId,
      resourceType: "APPLICATION_DOCUMENT",
      resourceId: stored.metadata.storageId,
      permissionChecked: "applications:view_documents",
      outcome: "ALLOWED",
      reasonCode: null,
      occurredAtIso: new Date().toISOString(),
    });

    return stored;
  }
}
