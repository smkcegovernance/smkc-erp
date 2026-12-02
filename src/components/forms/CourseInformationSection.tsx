"use client";

import Link from "next/link";
import type { RefObject } from "react";
import { Card } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import ui from "@/components/common/ui.module.css";
import type { CourseDetailViewModel } from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationForm.module.css";

interface CourseInformationSectionProps {
  course: CourseDetailViewModel;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

export function CourseInformationSection({
  course,
  locale,
  dict,
  headingRef,
}: CourseInformationSectionProps) {
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );
  const durationText = locale === "mr" ? course.durationMr : course.durationEn;
  const isRequired =
    course.educationRequirementClassification === "required_aavashyak";

  return (
    <Card elevated>
      <div className={styles.sectionHeadingRow}>
        <div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className={styles.sectionHeading}
          >
            {dict.applicationForm.sections.courseInfoTitle}
          </h2>
          <p className={styles.sectionSubtitle}>
            {dict.applicationForm.sections.courseInfoSubtitle}
          </p>
        </div>
        <StatusBadge variant="pending">
          {dict.homepage.registrationStatusBadge}
        </StatusBadge>
      </div>

      <Alert variant="info">
        {dict.applicationForm.courseSection.readOnlyNotice}
      </Alert>

      <dl className={styles.infoGrid}>
        <div className={styles.infoCell}>
          <dt className={styles.infoLabel}>
            {dict.applicationForm.courseSection.programmeLabel}
          </dt>
          <dd className={styles.infoValue}>
            {dict.organization.initialProgramme}
          </dd>
        </div>

        <div className={styles.infoCell}>
          <dt className={styles.infoLabel}>
            {dict.applicationForm.courseSection.courseNameLabel}
          </dt>
          <dd className={styles.infoValue} lang="en">
            {course.courseName}
          </dd>
        </div>

        <div className={styles.infoCell}>
          <dt className={styles.infoLabel}>
            {dict.courseDetail.courseCodeLabel}
          </dt>
          <dd className={styles.infoValue}>{course.courseCode}</dd>
        </div>

        <div className={styles.infoCell}>
          <dt className={styles.infoLabel}>
            {dict.courseDetail.durationLabel}
          </dt>
          <dd className={styles.infoValue}>{durationText}</dd>
        </div>

        <div className={styles.infoCell}>
          <dt className={styles.infoLabel}>
            {dict.courseDetail.capacityLabel}
          </dt>
          <dd className={styles.infoValue}>
            {numberFormatter.format(course.seatCapacity)}{" "}
            {dict.catalogue.card.seatsUnit}
          </dd>
        </div>

        <div className={styles.infoCell}>
          <dt className={styles.infoLabel}>
            {dict.courseDetail.registrationStatusLabel}
          </dt>
          <dd className={styles.infoValue}>
            {dict.homepage.registrationStatusBadge}
          </dd>
        </div>
      </dl>

      <div className={styles.questionCard}>
        <div className={styles.questionTop}>
          <span className={styles.infoLabel}>
            {dict.courseDetail.primaryEducationLabel}
          </span>
          <StatusBadge variant={isRequired ? "closed" : "pending"}>
            {isRequired
              ? dict.catalogue.card.requiredBadge
              : dict.catalogue.card.expectedBadge}
          </StatusBadge>
        </div>
        <p className={styles.infoValue} lang={locale}>
          {locale === "mr"
            ? course.educationCriterionMr
            : course.educationCriterionEn}
        </p>
        {locale === "en" ? (
          <p className={styles.sourceEnglishQuote}>
            {dict.catalogue.card.translationReviewNote} —{" "}
            <span lang="mr">{course.educationCriterionMr}</span>
          </p>
        ) : null}
      </div>

      <div className={styles.navButtonGroup} style={{ marginTop: "1rem" }}>
        <Link
          href={`/courses/${course.slug}?lang=${locale}`}
          className={`${ui.btn} ${ui.btnOutline}`}
        >
          {dict.applicationForm.courseSection.viewFullEligibilityLink}
        </Link>
        <Link
          href={`/apply?lang=${locale}`}
          className={`${ui.btn} ${ui.btnSecondary}`}
        >
          {dict.applicationForm.courseSection.chooseAnotherCourseLink}
        </Link>
      </div>
    </Card>
  );
}
