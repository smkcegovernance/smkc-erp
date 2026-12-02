import { Card, CardHeader } from "@/components/common/Card";
import { StatusBadge } from "@/components/common/Feedback";
import type { CourseDetailViewModel } from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./CourseDetail.module.css";

interface CourseSummaryProps {
  course: CourseDetailViewModel;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function CourseSummary({ course, locale, dict }: CourseSummaryProps) {
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  const durationText = locale === "mr" ? course.durationMr : course.durationEn;
  const isRequired =
    course.educationRequirementClassification === "required_aavashyak";

  return (
    <Card elevated>
      <CardHeader
        title={dict.courseDetail.summaryTitle}
        badge={
          <StatusBadge variant="pending">
            {dict.catalogue.card.registrationNotOpen}
          </StatusBadge>
        }
      />

      <dl className={styles.summaryGrid}>
        <div className={styles.summaryCell}>
          <dt className={styles.summaryLabel}>
            {dict.courseDetail.durationLabel}
          </dt>
          <dd className={styles.summaryValue}>{durationText}</dd>
        </div>

        <div className={styles.summaryCell}>
          <dt className={styles.summaryLabel}>
            {dict.courseDetail.capacityLabel}
          </dt>
          <dd className={styles.summaryValue}>
            {numberFormatter.format(course.seatCapacity)}{" "}
            {dict.catalogue.card.seatsUnit}
          </dd>
          <span className={styles.summarySubnote}>
            {dict.homepage.seatsSubnote}
          </span>
        </div>

        <div className={styles.summaryCell}>
          <dt className={styles.summaryLabel}>
            {dict.courseDetail.courseCodeLabel}
          </dt>
          <dd className={styles.summaryValue}>{course.courseCode}</dd>
        </div>

        <div className={styles.summaryCell}>
          <dt className={styles.summaryLabel}>
            {dict.courseDetail.registrationStatusLabel}
          </dt>
          <dd className={styles.summaryValue}>
            {dict.homepage.registrationStatusBadge}
          </dd>
        </div>
      </dl>

      <div className={styles.educationSummaryPanel}>
        <div className={styles.educationSummaryTop}>
          <span className={styles.panelHeadingLabel}>
            {dict.courseDetail.primaryEducationLabel}
          </span>
          <span
            className={isRequired ? styles.badgeRequired : styles.badgeExpected}
          >
            {isRequired
              ? dict.catalogue.card.requiredBadge
              : dict.catalogue.card.expectedBadge}
          </span>
        </div>

        {locale === "mr" ? (
          <p className={styles.primaryCriterionText} lang="mr">
            {course.educationCriterionMr}
          </p>
        ) : (
          <>
            <p className={styles.primaryCriterionText} lang="en">
              {course.educationCriterionEn}
            </p>
            <p className={styles.sourceReferenceText}>
              {dict.catalogue.card.translationReviewNote} —{" "}
              <strong lang="mr">{course.educationCriterionMr}</strong>
            </p>
          </>
        )}
      </div>
    </Card>
  );
}
