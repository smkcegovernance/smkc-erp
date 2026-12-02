"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/common/Button";
import {
  filterCourseCatalogue,
  type CourseCatalogueItem,
  type DurationFilterValue,
  type EducationFilterValue,
} from "@/lib/courses/catalogue-filter";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { CourseCard } from "./CourseCard";
import { CourseEmptyState } from "./CourseEmptyState";
import { CourseFilters } from "./CourseFilters";
import { CourseSearch } from "./CourseSearch";
import styles from "./CourseCatalogue.module.css";

interface CourseCatalogueClientProps {
  courses: readonly CourseCatalogueItem[];
  locale: SupportedLocale;
  labels: TranslationDictionary["catalogue"];
}

export function CourseCatalogueClient({
  courses,
  locale,
  labels,
}: CourseCatalogueClientProps) {
  const [query, setQuery] = useState("");
  const [education, setEducation] = useState<EducationFilterValue>("all");
  const [duration, setDuration] = useState<DurationFilterValue>("all");

  const filteredCourses = useMemo(
    () => filterCourseCatalogue(courses, { query, education, duration }),
    [courses, query, education, duration]
  );

  const hasActiveFilters =
    query.trim().length > 0 || education !== "all" || duration !== "all";

  function handleReset() {
    setQuery("");
    setEducation("all");
    setDuration("all");
  }

  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  const countMessage =
    locale === "mr"
      ? `${labels.showingPrefix} ${numberFormatter.format(courses.length)} ${labels.ofLabel} ${numberFormatter.format(filteredCourses.length)} ${labels.coursesSuffix}`
      : `${labels.showingPrefix} ${numberFormatter.format(filteredCourses.length)} ${labels.ofLabel} ${numberFormatter.format(courses.length)} ${labels.coursesSuffix}`;

  return (
    <section
      className={styles.catalogueSection}
      aria-labelledby="course-catalogue-heading"
    >
      <div className={styles.sectionHeader}>
        <h2 id="course-catalogue-heading" className={styles.sectionTitle}>
          {labels.sectionTitle}
        </h2>
        <p className={styles.sectionSubtitle}>{labels.sectionSubtitle}</p>
      </div>

      <div className={styles.controlsPanel}>
        <div className={styles.controlsRow}>
          <CourseSearch
            id="course-search-input"
            label={labels.searchLabel}
            placeholder={labels.searchPlaceholder}
            clearLabel={labels.clearSearch}
            value={query}
            onChange={setQuery}
            onClear={() => setQuery("")}
          />

          <CourseFilters
            educationValue={education}
            durationValue={duration}
            labels={labels}
            onEducationChange={setEducation}
            onDurationChange={setDuration}
          />

          <Button
            variant="outline"
            disabled={!hasActiveFilters}
            onClick={handleReset}
          >
            {labels.resetFilters}
          </Button>
        </div>

        <div className={styles.statusStrip}>
          <p className={styles.countText} aria-live="polite">
            {countMessage}
          </p>
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <CourseEmptyState
          title={labels.emptyTitle}
          body={labels.emptyBody}
          resetLabel={labels.resetFilters}
          onReset={handleReset}
        />
      ) : (
        <div className={styles.cardsGrid}>
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.slug}
              course={course}
              locale={locale}
              labels={labels.card}
            />
          ))}
        </div>
      )}
    </section>
  );
}
