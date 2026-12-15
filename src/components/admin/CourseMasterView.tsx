"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BackNavigation } from "@/components/common/BackNavigation";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { DataTable, type TableColumn } from "@/components/common/DataTable";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import {
  FormField,
  SelectInput,
  TextInput,
} from "@/components/common/FormControls";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import { DEFAULT_PROGRAMME_CODE } from "@/config/programme.config";
import type { CourseApplicationStatRow } from "@/types/admin";
import type { CourseDetailViewModel } from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { useOptionalAdminMockState } from "./AdminMockStateProvider";
import styles from "./AdminPortal.module.css";

interface CourseMasterViewProps {
  courses: readonly CourseDetailViewModel[];
  courseStats: readonly CourseApplicationStatRow[];
  locale: SupportedLocale;
  dict: TranslationDictionary;
  registrationControlsEnabled?: boolean;
}

export function CourseMasterView({
  courses,
  courseStats: initialCourseStats,
  locale,
  dict,
  registrationControlsEnabled = false,
}: CourseMasterViewProps) {
  const mockState = useOptionalAdminMockState();
  const [liveCourseStats, setLiveCourseStats] = useState(initialCourseStats);
  const courseStats = mockState
    ? mockState.getCourseStatsForProgramme(DEFAULT_PROGRAMME_CODE)
    : liveCourseStats;
  const [searchQuery, setSearchQuery] = useState("");
  const [educationFilter, setEducationFilter] = useState("all");
  const [durationFilter, setDurationFilter] = useState("all");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [registrationBusySlug, setRegistrationBusySlug] = useState<string | null>(null);
  const [registrationError, setRegistrationError] = useState<string | null>(null);

  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  const statsBySlug = useMemo(
    () => new Map(courseStats.map((row) => [row.slug, row])),
    [courseStats]
  );

  const durationOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const course of courses) {
      map.set(
        course.durationOriginal,
        locale === "mr" ? course.durationMr : course.durationEn
      );
    }
    return [...map.entries()];
  }, [courses, locale]);

  const filteredCourses = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();

    return [...courses]
      .sort((a, b) => a.srNo - b.srNo)
      .filter((course) => {
        if (
          educationFilter !== "all" &&
          course.educationStandard !== educationFilter
        ) {
          return false;
        }
        if (
          durationFilter !== "all" &&
          course.durationOriginal !== durationFilter
        ) {
          return false;
        }
        if (normalized.length > 0) {
          const haystack = [
            course.courseName,
            course.courseLabelMr,
            course.courseCode,
            course.slug,
          ]
            .join(" ")
            .toLowerCase();
          return haystack.includes(normalized);
        }
        return true;
      });
  }, [courses, searchQuery, educationFilter, durationFilter]);

  const selectedCourse = useMemo(
    () => courses.find((c) => c.slug === selectedSlug) ?? null,
    [courses, selectedSlug]
  );

  function resetFilters() {
    setSearchQuery("");
    setEducationFilter("all");
    setDurationFilter("all");
  }

  async function setCourseRegistration(
    slug: string,
    registrationOpen: boolean
  ) {
    setRegistrationBusySlug(slug);
    setRegistrationError(null);
    try {
      const response = await fetch(
        `/api/bff/admin/courses/${encodeURIComponent(slug)}/registration?programmeCode=${encodeURIComponent(DEFAULT_PROGRAMME_CODE)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ registrationOpen }),
        }
      );
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setRegistrationError(
          locale === "mr"
            ? payload.error?.messageMr
            : payload.error?.messageEn
        );
        return;
      }

      const updated = payload.data as {
        permanentlyClosed?: boolean;
        registrationOpen?: boolean;
        programmeRegistrationOpen?: boolean;
      };
      setLiveCourseStats((current) =>
        current.map((row) => {
          const programmeRegistrationOpen =
            registrationOpen
              ? updated.programmeRegistrationOpen ?? true
              : row.programmeRegistrationOpen;
          if (row.slug !== slug) {
            return {
              ...row,
              programmeRegistrationOpen,
              registrationStatus:
                programmeRegistrationOpen && !row.courseRegistrationClosed
                  ? "OPEN"
                  : "CLOSED",
            };
          }
          return {
            ...row,
            courseRegistrationClosed:
              updated.permanentlyClosed ?? !registrationOpen,
            programmeRegistrationOpen,
            registrationStatus: updated.registrationOpen ? "OPEN" : "CLOSED",
          };
        })
      );
    } catch {
      setRegistrationError(
        locale === "mr"
          ? "अभ्यासक्रम स्थिती अद्यतनित करता आली नाही."
          : "Unable to update course registration status."
      );
    } finally {
      setRegistrationBusySlug(null);
    }
  }

  const columns: readonly TableColumn<CourseDetailViewModel>[] = [
    {
      key: "srNo",
      header: dict.adminPortal.courses.colSrNo,
      render: (row) => numberFormatter.format(row.srNo),
    },
    {
      key: "code",
      header: dict.adminPortal.courses.colCourseCode,
      render: (row) => (
        <span style={{ fontFamily: "monospace", fontSize: "0.78rem" }}>
          {row.courseCode}
        </span>
      ),
    },
    {
      key: "name",
      header: dict.adminPortal.courses.colCourseName,
      render: (row) => (
        <div>
          <div style={{ fontWeight: 700, color: "var(--smkc-text-primary)" }}>
            {row.courseName}
          </div>
          {locale === "mr" ? (
            <div style={{ fontSize: "0.75rem", color: "var(--smkc-text-secondary)" }}>
              {row.courseLabelMr}
            </div>
          ) : null}
        </div>
      ),
    },
    {
      key: "duration",
      header: dict.adminPortal.courses.colDuration,
      render: (row) => (locale === "mr" ? row.durationMr : row.durationEn),
    },
    {
      key: "capacity",
      header: dict.adminPortal.courses.colCapacity,
      render: (row) => {
        const stat = statsBySlug.get(row.slug);
        const receivedCount = stat?.receivedCount ?? 0;
        const remainingSeats = Math.max(
          0,
          row.applicationLimit - receivedCount
        );
        return `${numberFormatter.format(remainingSeats)} / ${numberFormatter.format(row.applicationLimit)}`;
      },
    },
    {
      key: "education",
      header: dict.adminPortal.courses.colEducation,
      render: (row) =>
        locale === "mr" ? row.educationCriterionMr : row.educationCriterionEn,
    },
    {
      key: "apps",
      header: dict.adminPortal.courses.colReceivedApps,
      render: (row) => {
        const stat = statsBySlug.get(row.slug);
        const count = stat?.receivedCount ?? 0;
        return count > 0
          ? numberFormatter.format(count)
          : dict.adminPortal.courses.zeroApplicationsLabel;
      },
    },
    {
      key: "status",
      header: dict.adminPortal.courses.colStatus,
      render: (row) => {
        const stat = statsBySlug.get(row.slug);
        const isOpen = stat?.registrationStatus === "OPEN";
        const programmeClosed = stat?.programmeRegistrationOpen === false;
        return (
          <div style={{ display: "grid", gap: "0.35rem" }}>
            <StatusBadge variant={isOpen ? "open" : "pending"}>
              {isOpen
                ? locale === "mr" ? "नोंदणी सुरू" : "Registration Open"
                : programmeClosed
                  ? locale === "mr" ? "कार्यक्रम बंद" : "Programme Closed"
                  : locale === "mr" ? "अभ्यासक्रम बंद" : "Course Closed"}
            </StatusBadge>
          </div>
        );
      },
    },
    {
      key: "actions",
      header: dict.adminPortal.courses.colActions,
      render: (row) => (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
          <Button
            variant={selectedSlug === row.slug ? "primary" : "outline"}
            onClick={() =>
              setSelectedSlug((prev) => (prev === row.slug ? null : row.slug))
            }
            style={{ minHeight: "34px", padding: "0.3rem 0.65rem", fontSize: "0.75rem" }}
          >
            {selectedSlug === row.slug
              ? dict.adminPortal.courses.closeDetailButton
              : dict.adminPortal.courses.viewDetailButton}
          </Button>
          <Link
            href={`/admin/applications?course=${row.slug}&lang=${locale}`}
            className={`${ui.btn} ${ui.btnOutline}`}
            style={{ minHeight: "34px", padding: "0.3rem 0.65rem", fontSize: "0.75rem" }}
          >
            {dict.adminPortal.courses.filterApplicationsButton}
          </Link>
          {registrationControlsEnabled ? (
            <Button
              variant="outline"
              disabled={registrationBusySlug === row.slug}
              onClick={() => {
                const stat = statsBySlug.get(row.slug);
                void setCourseRegistration(
                  row.slug,
                  stat?.registrationStatus !== "OPEN"
                );
              }}
              style={{ minHeight: "34px", padding: "0.3rem 0.65rem", fontSize: "0.75rem" }}
            >
              {registrationBusySlug === row.slug
                ? locale === "mr" ? "अद्यतनित..." : "Updating..."
                : statsBySlug.get(row.slug)?.registrationStatus !== "OPEN"
                  ? locale === "mr" ? "अभ्यासक्रम सुरू करा" : "Open Course"
                  : locale === "mr" ? "अभ्यासक्रम बंद करा" : "Close Course"}
            </Button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--smkc-space-5)" }}>
      <div>
        <BackNavigation
          href="/admin/dashboard"
          fallbackHref="/admin/dashboard"
          label={dict.navigationAids.backToDashboard}
          locale={locale}
        />
      </div>

      <PageHeading
        eyebrow={dict.adminPortal.courses.eyebrow}
        title={dict.adminPortal.courses.title}
        subtitle={dict.adminPortal.courses.subtitle}
      />

      {registrationError ? <Alert variant="error">{registrationError}</Alert> : null}
      {registrationControlsEnabled &&
      courseStats.some((stat) => stat.programmeRegistrationOpen === false) ? (
        <Alert variant="info">
          {locale === "mr"
            ? "प्रत्येक अभ्यासक्रम स्वतंत्रपणे सुरू/बंद करता येतो, परंतु सार्वजनिक नोंदणीसाठी कार्यक्रमही सुरू करणे आवश्यक आहे. "
            : "Courses can be opened or closed individually, but programme registration must also be open for public applications. "}
          <Link href="/admin/settings">
            {locale === "mr" ? "कार्यक्रम सेटिंग्ज उघडा" : "Open programme settings"}
          </Link>
          .
        </Alert>
      ) : null}

      <Card>
        <div className={styles.filterGrid}>
          <FormField
            id="course-master-search"
            label={dict.adminPortal.courses.searchLabel}
          >
            <TextInput
              id="course-master-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={dict.adminPortal.courses.searchPlaceholder}
            />
          </FormField>

          <FormField
            id="course-master-education"
            label={dict.adminPortal.courses.educationFilterLabel}
          >
            <SelectInput
              id="course-master-education"
              value={educationFilter}
              onChange={(event) => setEducationFilter(event.target.value)}
            >
              <option value="all">
                {dict.adminPortal.courses.allEducationOption}
              </option>
              <option value="7th">7th</option>
              <option value="8th">8th</option>
              <option value="10th">10th</option>
              <option value="12th">12th</option>
            </SelectInput>
          </FormField>

          <FormField
            id="course-master-duration"
            label={dict.adminPortal.courses.durationFilterLabel}
          >
            <SelectInput
              id="course-master-duration"
              value={durationFilter}
              onChange={(event) => setDurationFilter(event.target.value)}
            >
              <option value="all">
                {dict.adminPortal.courses.allDurationOption}
              </option>
              {durationOptions.map(([original, label]) => (
                <option key={original} value={original}>
                  {label}
                </option>
              ))}
            </SelectInput>
          </FormField>

          <Button variant="outline" onClick={resetFilters}>
            {dict.adminPortal.courses.resetFiltersButton}
          </Button>
        </div>

        <div className={styles.toolbarRow}>
          <span
            style={{
              fontSize: "var(--smkc-font-size-xs)",
              color: "var(--smkc-text-secondary)",
              fontWeight: 600,
            }}
          >
            {dict.adminPortal.courses.countSummaryPrefix}{" "}
            {numberFormatter.format(filteredCourses.length)}{" "}
            {dict.adminPortal.courses.countSummaryOf}{" "}
            {numberFormatter.format(courses.length)}{" "}
            {dict.adminPortal.courses.countSummarySuffix}
          </span>
        </div>
      </Card>

      {selectedCourse ? (
        <section
          className={styles.detailDrawerCard}
          aria-labelledby="course-detail-drawer-title"
        >
          <div className={styles.previewBannerTop}>
            <div>
              <h2
                id="course-detail-drawer-title"
                style={{
                  margin: 0,
                  fontSize: "var(--smkc-font-size-lg)",
                  color: "var(--smkc-text-primary)",
                }}
              >
                {numberFormatter.format(selectedCourse.srNo)}.{" "}
                {selectedCourse.courseName}
              </h2>
              <p
                style={{
                  margin: "2px 0 0 0",
                  fontSize: "var(--smkc-font-size-xs)",
                  color: "var(--smkc-text-secondary)",
                }}
              >
                {selectedCourse.courseLabelMr} · {selectedCourse.courseCode}
              </p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              <Link
                href={`/courses/${selectedCourse.slug}?lang=${locale}`}
                className={`${ui.btn} ${ui.btnOutline}`}
              >
                {dict.adminPortal.courses.openPublicPageButton}
              </Link>
              <Button variant="secondary" onClick={() => setSelectedSlug(null)}>
                {dict.navigationAids.backToCourseMaster}
              </Button>
            </div>
          </div>

          <Alert variant="info">
            {dict.adminPortal.courses.detailReadOnlyNote}
          </Alert>

          <dl className={styles.summaryKvGrid}>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.courses.colCourseCode}</dt>
              <dd>{selectedCourse.courseCode}</dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.courses.colDuration}</dt>
              <dd>
                {locale === "mr"
                  ? selectedCourse.durationMr
                  : selectedCourse.durationEn}
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.courses.colCapacity}</dt>
              <dd>
                {numberFormatter.format(selectedCourse.seatCapacity)} /{" "}
                {numberFormatter.format(selectedCourse.applicationLimit)}
              </dd>
            </div>
          </dl>

          <div>
            <h3
              style={{
                margin: "0 0 0.5rem 0",
                fontSize: "var(--smkc-font-size-sm)",
                color: "var(--smkc-text-primary)",
              }}
            >
              {dict.adminPortal.courses.detailMarathiCriteriaHeading}
            </h3>
            <ul
              style={{
                margin: 0,
                paddingLeft: "1.25rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.35rem",
                fontSize: "var(--smkc-font-size-sm)",
              }}
            >
              {selectedCourse.generalCriteria.map((criterion) => (
                <li key={criterion.order} lang="mr">
                  {criterion.textMr}{" "}
                  {criterion.marathiKeyword ? (
                    <StatusBadge
                      variant={
                        criterion.marathiKeyword === "आवश्यक" ? "closed" : "info"
                      }
                    >
                      {criterion.marathiKeyword}
                    </StatusBadge>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>

          {selectedCourse.specialNotes.length > 0 ? (
            <div>
              <h3
                style={{
                  margin: "0 0 0.5rem 0",
                  fontSize: "var(--smkc-font-size-sm)",
                  color: "var(--smkc-text-primary)",
                }}
              >
                {dict.adminPortal.courses.detailSpecialNotesHeading}
              </h3>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: "1.25rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.35rem",
                  fontSize: "var(--smkc-font-size-sm)",
                }}
              >
                {selectedCourse.specialNotes.map((note) => (
                  <li key={note.order} lang="mr">
                    {note.textMr}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {locale === "en" ? (
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  marginBottom: "0.5rem",
                }}
              >
                <h3
                  style={{
                    margin: 0,
                    fontSize: "var(--smkc-font-size-sm)",
                    color: "var(--smkc-text-primary)",
                  }}
                >
                  {dict.adminPortal.courses.detailEnglishPreviewHeading}
                </h3>
                <StatusBadge variant="pending">
                  {dict.adminPortal.courses.detailPendingReviewTag}
                </StatusBadge>
              </div>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: "1.25rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.35rem",
                  fontSize: "var(--smkc-font-size-sm)",
                }}
              >
                {selectedCourse.allCriteria.map((criterion) => (
                  <li key={`en-${criterion.order}`}>{criterion.textEn}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}

      <Card elevated>
        {filteredCourses.length === 0 ? (
          <div style={{ padding: "1.5rem", textAlign: "center" }}>
            <h2 style={{ margin: "0 0 0.5rem 0", fontSize: "var(--smkc-font-size-md)" }}>
              {dict.adminPortal.courses.emptyTitle}
            </h2>
            <p
              style={{
                margin: "0 0 1rem 0",
                fontSize: "var(--smkc-font-size-sm)",
                color: "var(--smkc-text-secondary)",
              }}
            >
              {dict.adminPortal.courses.emptyBody}
            </p>
            <Button variant="outline" onClick={resetFilters}>
              {dict.adminPortal.courses.resetFiltersButton}
            </Button>
          </div>
        ) : (
          <DataTable
            caption={dict.adminPortal.courses.tableCaption}
            columns={columns}
            rows={filteredCourses}
            getRowKey={(row) => row.courseCode}
            emptyLabel={dict.adminPortal.courses.emptyTitle}
          />
        )}
      </Card>
    </div>
  );
}
