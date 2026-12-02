import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import type {
  CourseCriterionDetail,
  CourseDetailViewModel,
} from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./CourseDetail.module.css";

interface CourseEligibilityCriteriaProps {
  course: CourseDetailViewModel;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

function getCriterionClassificationBadge(
  criterion: CourseCriterionDetail,
  dict: TranslationDictionary
): { label: string; className: string } {
  if (criterion.requirementClassification === "required_aavashyak") {
    return {
      label: dict.catalogue.card.requiredBadge,
      className: styles.badgeRequired ?? "",
    };
  }
  if (criterion.requirementClassification === "expected_apekshit") {
    return {
      label: dict.catalogue.card.expectedBadge,
      className: styles.badgeExpected ?? "",
    };
  }
  return {
    label: dict.courseDetail.generalCriterionBadge,
    className: styles.badgeNeutral ?? "",
  };
}

export function CourseEligibilityCriteria({
  course,
  locale,
  dict,
}: CourseEligibilityCriteriaProps) {
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  const countLabel =
    course.specialNotes.length > 0
      ? `${numberFormatter.format(course.generalCriteria.length)} ${dict.courseDetail.criteriaCountUnit} + ${numberFormatter.format(course.specialNotes.length)} ${dict.courseDetail.noteCountUnit}`
      : `${numberFormatter.format(course.generalCriteria.length)} ${dict.courseDetail.criteriaCountUnit}`;

  return (
    <Card>
      <CardHeader
        title={dict.courseDetail.eligibilityTitle}
        badge={<StatusBadge variant="info">{countLabel}</StatusBadge>}
      />

      <div className={styles.sectionIntroSpacing}>
        <Alert variant="info">{dict.courseDetail.eligibilityInfoNotice}</Alert>
      </div>

      <ol className={styles.criteriaList}>
        {course.generalCriteria.map((criterion) => {
          const badge = getCriterionClassificationBadge(criterion, dict);

          return (
            <li key={criterion.order} className={styles.criterionItem}>
              <span className={styles.criterionOrder}>
                {numberFormatter.format(criterion.order)}
              </span>

              <div className={styles.criterionContent}>
                <div className={styles.criterionMetaRow}>
                  <span className={badge.className}>{badge.label}</span>
                  {locale === "en" &&
                  criterion.englishReviewStatus === "pending_review" ? (
                    <span className={styles.reviewMicroNote}>
                      {dict.catalogue.card.translationReviewNote}
                    </span>
                  ) : null}
                </div>

                {locale === "mr" ? (
                  <p className={styles.criterionText} lang="mr">
                    {criterion.textMr}
                  </p>
                ) : (
                  <>
                    <p className={styles.criterionText} lang="en">
                      {criterion.textEn}
                    </p>
                    <p className={styles.sourceReferenceText}>
                      {dict.courseDetail.originalMarathiLabel}{" "}
                      <span lang="mr">{criterion.textMr}</span>
                    </p>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {course.specialNotes.map((note) => (
        <aside
          key={note.order}
          className={styles.specialNoteWrapper}
          aria-labelledby={`course-special-note-${note.order}`}
        >
          <div className={styles.specialNoteHeader}>
            <h3
              id={`course-special-note-${note.order}`}
              className={styles.specialNoteTitle}
            >
              {dict.courseDetail.specialNoteTitle} (
              {dict.catalogue.card.serialPrefix}
              {numberFormatter.format(note.order)})
            </h3>
            <span className={styles.badgeRequired}>
              {note.requirementClassification === "required_aavashyak"
                ? dict.catalogue.card.requiredBadge
                : dict.catalogue.card.expectedBadge}
            </span>
          </div>

          {locale === "mr" ? (
            <p className={styles.criterionText} lang="mr">
              {note.textMr}
            </p>
          ) : (
            <>
              <p className={styles.criterionText} lang="en">
                {note.textEn}
              </p>
              <p className={styles.sourceReferenceText}>
                {dict.catalogue.card.translationReviewNote} —{" "}
                {dict.courseDetail.originalMarathiLabel}{" "}
                <strong lang="mr">{note.textMr}</strong>
              </p>
            </>
          )}

          <p className={styles.reviewMicroNote}>
            {dict.courseDetail.specialNotePendingDisclaimer}
          </p>
        </aside>
      ))}
    </Card>
  );
}
