import Link from "next/link";
import { StatusBadge } from "@/components/common/Feedback";
import ui from "@/components/common/ui.module.css";
import type { CourseCatalogueItem } from "@/lib/courses/catalogue-filter";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { CourseIcon } from "./CourseIcon";
import styles from "./CourseCard.module.css";

interface CourseCardProps {
  course: CourseCatalogueItem;
  locale: SupportedLocale;
  labels: TranslationDictionary["catalogue"]["card"];
}

export function CourseCard({ course, locale, labels }: CourseCardProps) {
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  const isRequired =
    course.educationRequirementClassification === "required_aavashyak";
  const durationDisplay = locale === "mr" ? course.durationMr : course.durationEn;
  const capacityDisplay = `${numberFormatter.format(course.seatCapacity)} ${labels.seatsUnit}`;

  return (
    <article className={styles.card}>
      <div className={styles.cardTop}>
        <div className={styles.serialCluster}>
          <span className={styles.serialBadge}>
            {labels.serialPrefix}
            {numberFormatter.format(course.srNo)}
          </span>
          <span className={styles.iconBox}>
            <CourseIcon iconKey={course.iconKey} />
          </span>
        </div>

        <StatusBadge variant="pending">
          {labels.registrationNotOpen}
        </StatusBadge>
      </div>

      <h3 className={styles.title} lang="en">
        {course.courseName}
      </h3>

      {locale === "mr" ? (
        <>
          <p className={styles.marathiSubtitle} lang="mr">
            {course.courseLabelMr}
          </p>
          {course.labelMrReviewStatus === "pending_review" ? (
            <p className={styles.marathiLabelNote}>{labels.marathiLabelNote}</p>
          ) : null}
        </>
      ) : null}

      <dl className={styles.factsList}>
        <div className={styles.factItem}>
          <dt className={styles.factLabel}>{labels.durationLabel}</dt>
          <dd className={styles.factValue}>{durationDisplay}</dd>
        </div>

        <div className={styles.factItem}>
          <dt className={styles.factLabel}>{labels.capacityLabel}</dt>
          <dd className={styles.factValue}>{capacityDisplay}</dd>
        </div>
      </dl>

      <div className={styles.educationBox}>
        <div className={styles.educationHeader}>
          <span className={styles.educationHeading}>
            {labels.educationLabel}
          </span>
          <span
            className={isRequired ? styles.badgeRequired : styles.badgeExpected}
          >
            {isRequired ? labels.requiredBadge : labels.expectedBadge}
          </span>
        </div>

        {locale === "mr" ? (
          <p className={styles.educationText} lang="mr">
            {course.educationCriterionMr}
          </p>
        ) : (
          <>
            <p className={styles.educationText} lang="en">
              {course.educationCriterionEn}
            </p>
            {course.educationEnReviewStatus === "pending_review" ? (
              <p className={styles.educationReviewNote}>
                {labels.translationReviewNote} —{" "}
                <span lang="mr">{course.educationCriterionMr}</span>
              </p>
            ) : null}
          </>
        )}
      </div>

      <div className={styles.cardFooter}>
        <Link
          href={`/courses/${course.slug}?lang=${locale}`}
          className={`${ui.btn} ${ui.btnPrimary} ${ui.btnFullWidth}`}
        >
          {labels.viewCourse}
        </Link>
      </div>
    </article>
  );
}
