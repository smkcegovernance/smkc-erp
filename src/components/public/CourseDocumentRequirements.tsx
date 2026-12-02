import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge, type StatusVariant } from "@/components/common/Feedback";
import type {
  CourseDetailViewModel,
  DocumentRequirementCategory,
  DocumentRequirementStatus,
  PreliminaryDocumentItem,
} from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./CourseDetail.module.css";

interface CourseDocumentRequirementsProps {
  course: CourseDetailViewModel;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

const CATEGORY_ORDER: readonly DocumentRequirementCategory[] = [
  "identity_age",
  "education",
  "residence",
  "other",
];

function getDocumentStatusBadgeInfo(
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
      return {
        label: dict.courseDetail.docStatusOptional,
        variant: "info",
      };
    case "conditional":
      return {
        label: dict.courseDetail.docStatusConditional,
        variant: "info",
      };
    case "pending_confirmation":
      return {
        label: dict.courseDetail.docStatusPendingConfirmation,
        variant: "pending",
      };
  }
}

function getCategoryTitle(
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

export function CourseDocumentRequirements({
  course,
  locale,
  dict,
}: CourseDocumentRequirementsProps) {
  const itemsByCategory = new Map<
    DocumentRequirementCategory,
    PreliminaryDocumentItem[]
  >();

  for (const category of CATEGORY_ORDER) {
    itemsByCategory.set(category, []);
  }
  for (const item of course.documentRequirements) {
    itemsByCategory.get(item.category)?.push(item);
  }

  return (
    <Card>
      <CardHeader
        title={dict.courseDetail.documentsTitle}
        badge={
          <StatusBadge variant="pending">
            {dict.courseDetail.documentsPendingBadge}
          </StatusBadge>
        }
      />

      <Alert variant="warning">{dict.courseDetail.documentsDisclaimer}</Alert>

      <div className={styles.docGroupsGrid}>
        {CATEGORY_ORDER.map((category) => {
          const groupItems = itemsByCategory.get(category) ?? [];

          return (
            <section
              key={category}
              className={styles.docGroupCard}
              aria-labelledby={`doc-group-${category}`}
            >
              <h3 id={`doc-group-${category}`} className={styles.docGroupTitle}>
                {getCategoryTitle(category, dict)}
              </h3>

              <ul className={styles.docList}>
                {groupItems.map((doc) => {
                  const statusBadge = getDocumentStatusBadgeInfo(
                    doc.status,
                    dict
                  );
                  const title = locale === "mr" ? doc.titleMr : doc.titleEn;
                  const description =
                    locale === "mr" ? doc.descriptionMr : doc.descriptionEn;
                  const alternatives =
                    locale === "mr" ? doc.alternativesMr : doc.alternativesEn;

                  return (
                    <li key={doc.id} className={styles.docItem}>
                      <div className={styles.docItemTop}>
                        <p className={styles.docItemTitle}>{title}</p>
                        <StatusBadge variant={statusBadge.variant}>
                          {statusBadge.label}
                        </StatusBadge>
                      </div>

                      <p className={styles.docItemDesc}>{description}</p>

                      {alternatives && alternatives.length > 0 ? (
                        <ul className={styles.docAlternativesList}>
                          {alternatives.map((alt) => (
                            <li key={alt}>{alt}</li>
                          ))}
                        </ul>
                      ) : null}

                      {doc.isDynamicEducationProof ? (
                        <p className={styles.docConfigNote}>
                          {dict.courseDetail.higherQualificationNote}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </Card>
  );
}
