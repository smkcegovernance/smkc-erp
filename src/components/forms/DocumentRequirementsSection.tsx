"use client";

import type { RefObject } from "react";
import { Card } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import type {
  DeclarationConfiguration,
  MockUploadedAttachment,
  ValidationErrorKey,
} from "@/types/application-form";
import type {
  CourseDetailViewModel,
  DocumentRequirementCategory,
  PreliminaryDocumentItem,
} from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { DeclarationSection } from "./DeclarationSection";
import { MockDocumentUpload } from "./MockDocumentUpload";
import styles from "./ApplicationForm.module.css";

interface DocumentRequirementsSectionProps {
  course: CourseDetailViewModel;
  declaration: DeclarationConfiguration;
  mockAttachments: Record<string, MockUploadedAttachment | undefined>;
  declarationAccepted: boolean;
  errors: Record<string, ValidationErrorKey>;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  headingRef: RefObject<HTMLHeadingElement | null>;
  dataMode: "mock" | "external-api";
  onUploadDocument: (
    docId: string,
    file: File
  ) => Promise<MockUploadedAttachment>;
  onAttachMock: (docId: string, record: MockUploadedAttachment) => void;
  onRemoveMock: (docId: string) => void;
  onChangeDeclaration: (nextValue: boolean) => void;
}

const CATEGORY_ORDER: readonly DocumentRequirementCategory[] = [
  "identity_age",
  "education",
  "residence",
  "other",
];

function getCategoryLabel(
  category: DocumentRequirementCategory,
  dict: TranslationDictionary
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

export function DocumentRequirementsSection({
  course,
  declaration,
  mockAttachments,
  declarationAccepted,
  errors,
  locale,
  dict,
  headingRef,
  dataMode,
  onUploadDocument,
  onAttachMock,
  onRemoveMock,
  onChangeDeclaration,
}: DocumentRequirementsSectionProps) {
  const grouped = new Map<
    DocumentRequirementCategory,
    PreliminaryDocumentItem[]
  >();
  for (const cat of CATEGORY_ORDER) {
    grouped.set(cat, []);
  }
  for (const item of course.documentRequirements) {
    grouped.get(item.category)?.push(item);
  }

  return (
    <Card elevated>
      <div className={styles.sectionHeadingRow}>
        <div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className={styles.sectionHeading}
          >
            {dict.applicationForm.sections.documentRequirementsTitle}
          </h2>
          <p className={styles.sectionSubtitle}>
            {dict.applicationForm.sections.documentRequirementsSubtitle}
          </p>
        </div>
        <StatusBadge variant="pending">
          {dict.courseDetail.documentsPendingBadge}
        </StatusBadge>
      </div>

      <Alert variant="warning">
        {dict.applicationForm.documentSection.syntheticOnlyDisclaimer}
      </Alert>

      <div className={styles.docGroupList}>
        {CATEGORY_ORDER.map((category) => {
          const items = grouped.get(category) ?? [];

          return (
            <div key={category} className={styles.docGroupSection}>
              <h3 className={styles.docGroupHeading}>
                {getCategoryLabel(category, dict)}
              </h3>
              <div className={styles.docUploadGrid}>
                {items.map((doc) => (
                  <MockDocumentUpload
                    key={doc.id}
                    doc={doc}
                    attachment={mockAttachments[doc.id]}
                    locale={locale}
                    dict={dict}
                    dataMode={dataMode}
                    onUploadDocument={onUploadDocument}
                    onAttachMock={onAttachMock}
                    onRemoveMock={onRemoveMock}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <DeclarationSection
        declaration={declaration}
        accepted={declarationAccepted}
        error={errors.declarationAccepted}
        locale={locale}
        dict={dict}
        onChangeAccepted={onChangeDeclaration}
      />
    </Card>
  );
}
