import { BackNavigation } from "@/components/common/BackNavigation";
import { StatusBadge } from "@/components/common/Feedback";
import type { CourseDetailViewModel } from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { CourseIcon } from "./CourseIcon";
import styles from "./CourseDetail.module.css";

interface CourseDetailHeaderProps {
  course: CourseDetailViewModel;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function CourseDetailHeader({
  course,
  locale,
  dict,
}: CourseDetailHeaderProps) {
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  return (
    <header className={styles.headerCard}>
      <div className={styles.headerLayout}>
        <div className={styles.headerIdentity}>
          <div className={styles.eyebrowRow}>
            <span className={styles.serialChip}>
              {dict.catalogue.card.serialPrefix}
              {numberFormatter.format(course.srNo)}
            </span>
            <p className={styles.programmeEyebrow}>
              {dict.organization.initialProgramme}
            </p>
          </div>

          <div className={styles.titleRow}>
            <span className={styles.iconBox}>
              <CourseIcon iconKey={course.iconKey} />
            </span>
            <div>
              <h1 className={styles.courseTitle} lang="en">
                {course.courseName}
              </h1>

              {locale === "mr" ? (
                <>
                  <p className={styles.marathiSubtitle} lang="mr">
                    {course.courseLabelMr}
                  </p>
                  {course.labelMrReviewStatus === "pending_review" ? (
                    <p className={styles.reviewMicroNote}>
                      {dict.catalogue.card.marathiLabelNote}
                    </p>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>
        </div>

        <div className={styles.headerActions}>
          <StatusBadge variant="pending">
            {dict.homepage.registrationStatusBadge}
          </StatusBadge>
          <BackNavigation
            href="/apply"
            fallbackHref="/apply"
            label={dict.courseDetail.backToAllCourses}
            locale={locale}
          />
        </div>
      </div>
    </header>
  );
}
