"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BackNavigation } from "@/components/common/BackNavigation";
import { Button } from "@/components/common/Button";
import { Card, CardHeader } from "@/components/common/Card";
import { DataTable, type TableColumn } from "@/components/common/DataTable";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import {
  FormField,
  SelectInput,
  TextInput,
} from "@/components/common/FormControls";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import { ApplicationStatusBadge } from "@/components/public/ApplicationStatusBadge";
import { ApplicationStatusTimeline } from "@/components/public/ApplicationStatusTimeline";
import { getApplicationStatusConfig } from "@/config/application-status.config";
import {
  filterAdminApplications,
  paginateAdminApplications,
  sortAdminApplications,
} from "@/lib/admin/admin-portal-analytics";
import type {
  AdminApplicationSortField,
  AdminApplicationStatusFilter,
  AdminSortDirection,
} from "@/types/admin";
import type { ApplicationTrackingRecord } from "@/types/application-status";
import type { CourseDetailViewModel } from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import type { ProgrammeDefinition } from "@/types/programme";
import {
  DEFAULT_ADMIN_APPLICATION_FILTERS,
  useOptionalAdminMockState,
} from "./AdminMockStateProvider";
import styles from "./AdminPortal.module.css";

interface AdminApplicationsViewProps {
  applications: readonly ApplicationTrackingRecord[];
  programmes: readonly ProgrammeDefinition[];
  courses: readonly CourseDetailViewModel[];
  locale: SupportedLocale;
  dict: TranslationDictionary;
  initialStatus?: AdminApplicationStatusFilter;
  initialCourseSlug?: string;
  initialProgrammeCode?: string;
  initialSelectedRef?: string;
  dataMode?: "mock" | "external-api";
}

export function AdminApplicationsView({
  applications: initialApplications,
  programmes,
  courses,
  locale,
  dict,
  initialStatus = "ALL",
  initialCourseSlug = "all",
  initialProgrammeCode = "all",
  initialSelectedRef = "",
  dataMode = "mock",
}: AdminApplicationsViewProps) {
  const router = useRouter();
  const mockState = useOptionalAdminMockState();
  const applications = mockState
    ? mockState.trackingRecords
    : initialApplications;

  const saved = mockState?.savedListFilters;
  const shouldRestoreSaved = Boolean(
    saved &&
      saved.status === initialStatus &&
      saved.courseSlug === initialCourseSlug &&
      saved.programmeCode === initialProgrammeCode &&
      !initialSelectedRef
  );

  const [query, setQuery] = useState(
    shouldRestoreSaved && saved ? saved.query : ""
  );
  const [programmeCode, setProgrammeCode] = useState(initialProgrammeCode);
  const [courseSlug, setCourseSlug] = useState(initialCourseSlug);
  const [status, setStatus] =
    useState<AdminApplicationStatusFilter>(initialStatus);
  const [appliedDateIso, setAppliedDateIso] = useState(
    shouldRestoreSaved && saved ? saved.appliedDateIso : "all"
  );
  const [sortBy, setSortBy] = useState<AdminApplicationSortField>(
    shouldRestoreSaved && saved ? saved.sortBy : "date"
  );
  const [sortDirection, setSortDirection] = useState<AdminSortDirection>(
    shouldRestoreSaved && saved ? saved.sortDirection : "desc"
  );
  const [pageSize, setPageSize] = useState<number>(
    shouldRestoreSaved && saved ? saved.pageSize : 10
  );
  const [requestedPage, setRequestedPage] = useState<number>(
    shouldRestoreSaved && saved ? saved.requestedPage : 1
  );
  const [selectedRef, setSelectedRef] = useState<string>(initialSelectedRef);

  useEffect(() => {
    if (shouldRestoreSaved && saved && saved.scrollY > 0) {
      window.scrollTo({ top: saved.scrollY, behavior: "auto" });
    }
  }, [shouldRestoreSaved, saved]);

  function persistCurrentListState() {
    mockState?.saveListFilters({
      query,
      programmeCode,
      courseSlug,
      status,
      appliedDateIso,
      sortBy,
      sortDirection,
      pageSize,
      requestedPage,
      scrollY: typeof window !== "undefined" ? window.scrollY : 0,
    });
  }

  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  const availableDates = useMemo(() => {
    const map = new Map<string, string>();
    for (const app of applications) {
      if (app.appliedDateIso) {
        map.set(
          app.appliedDateIso,
          locale === "mr" ? app.appliedDateMr : app.appliedDateEn
        );
      }
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [applications, locale]);

  const filtered = useMemo(
    () =>
      filterAdminApplications(applications, {
        query,
        programmeCode,
        courseSlug,
        status,
        appliedDateIso,
      }),
    [applications, query, programmeCode, courseSlug, status, appliedDateIso]
  );

  const sorted = useMemo(
    () => sortAdminApplications(filtered, sortBy, sortDirection),
    [filtered, sortBy, sortDirection]
  );

  const paginated = useMemo(
    () => paginateAdminApplications(sorted, requestedPage, pageSize),
    [sorted, requestedPage, pageSize]
  );

  const selectedApplication = useMemo(
    () =>
      applications.find((app) => app.applicationNumber === selectedRef) ?? null,
    [applications, selectedRef]
  );

  const programmeByCode = useMemo(
    () => new Map(programmes.map((p) => [p.programmeCode, p])),
    [programmes]
  );

  function resetAllFilters() {
    setQuery("");
    setProgrammeCode("all");
    setCourseSlug("all");
    setStatus("ALL");
    setAppliedDateIso("all");
    setSortBy("date");
    setSortDirection("desc");
    setPageSize(10);
    setRequestedPage(1);
    mockState?.saveListFilters(DEFAULT_ADMIN_APPLICATION_FILTERS);
    router.replace(`/admin/applications?lang=${locale}`);
  }

  const columns: readonly TableColumn<ApplicationTrackingRecord>[] = [
    {
      key: "ref",
      header: dict.adminPortal.applications.colRef,
      render: (row) => (
        <span style={{ fontFamily: "monospace", fontWeight: 700 }}>
          {row.applicationNumber}
        </span>
      ),
    },
    {
      key: "applicant",
      header: dict.adminPortal.applications.colApplicant,
      render: (row) => (
        <div>
          <div style={{ fontWeight: 700, color: "var(--smkc-text-primary)" }}>
            {row.syntheticApplicantName}
          </div>
          <div style={{ fontSize: "0.7rem", color: "var(--smkc-text-muted)" }}>
            {dataMode === "external-api"
              ? locale === "mr"
                ? "थेट डेटाबेस नोंद"
                : "LIVE DATABASE RECORD"
              : dict.adminPortal.applications.summarySyntheticBadge}
          </div>
        </div>
      ),
    },
    {
      key: "course",
      header: dict.adminPortal.applications.colCourse,
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.courseName}</div>
          <div style={{ fontSize: "0.72rem", color: "var(--smkc-text-secondary)" }}>
            {row.courseCode}
          </div>
        </div>
      ),
    },
    {
      key: "city",
      header: dict.adminPortal.applications.colCity,
      render: (row) =>
        (locale === "mr" ? row.claimedCityMr : row.claimedCityEn) ??
        dict.adminPortal.applications.cityUnknownLabel,
    },
    {
      key: "appliedDate",
      header: dict.adminPortal.applications.colAppliedDate,
      render: (row) =>
        locale === "mr" ? row.appliedDateMr : row.appliedDateEn,
    },
    {
      key: "status",
      header: dict.adminPortal.applications.colStatus,
      render: (row) => (
        <ApplicationStatusBadge status={row.status} locale={locale} />
      ),
    },
    {
      key: "actions",
      header: dict.adminPortal.applications.colActions,
      render: (row) => (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
          <Link
            href={`/admin/applications/${row.applicationNumber}?lang=${locale}`}
            onClick={persistCurrentListState}
            className={`${ui.btn} ${ui.btnPrimary}`}
            style={{
              minHeight: "34px",
              padding: "0.3rem 0.65rem",
              fontSize: "0.75rem",
            }}
          >
            {row.status === "SUBMITTED" || row.status === "UNDER_REVIEW"
              ? dict.adminPortal.applications.scrutinizeButton
              : dict.adminPortal.applications.viewApplicationButton}
          </Link>
          <Button
            variant={
              selectedRef === row.applicationNumber ? "secondary" : "outline"
            }
            onClick={() =>
              setSelectedRef((prev) =>
                prev === row.applicationNumber ? "" : row.applicationNumber
              )
            }
            style={{
              minHeight: "34px",
              padding: "0.3rem 0.65rem",
              fontSize: "0.75rem",
            }}
          >
            {selectedRef === row.applicationNumber
              ? dict.adminPortal.applications.closeSummaryButton
              : dict.adminPortal.applications.viewSummaryButton}
          </Button>
        </div>
      ),
    },
  ];

  const selectedProgramme = selectedApplication
    ? programmeByCode.get(selectedApplication.programmeCode)
    : undefined;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--smkc-space-5)" }}>
      <div className={styles.scrutinyHeaderActions}>
        <BackNavigation
          href="/admin/dashboard"
          fallbackHref="/admin/dashboard"
          label={dict.navigationAids.backToDashboard}
          locale={locale}
        />

        {mockState?.hasSessionModifications ? (
          <Button
            variant="secondary"
            onClick={() => mockState.resetDemonstration()}
          >
            {dict.adminPortal.scrutiny.resetDemoButton}
          </Button>
        ) : null}
      </div>

      <PageHeading
        eyebrow={dataMode === "external-api"
          ? locale === "mr" ? "थेट प्रशासनिक नोंदी" : "Live Administrative Records"
          : dict.adminPortal.applications.eyebrow}
        title={dataMode === "external-api"
          ? locale === "mr" ? "अर्ज निर्देशिका" : "Applications Directory"
          : dict.adminPortal.applications.title}
        subtitle={dataMode === "external-api"
          ? locale === "mr" ? "Oracle डेटाबेसमधील थेट अर्ज नोंदी शोधा व तपासा." : "Search, filter, and review live Oracle database application records."
          : dict.adminPortal.applications.subtitle}
      />

      {dataMode === "mock" ? (
        <Alert variant="info">
          {dict.adminPortal.applications.scrutinyDeferredNotice}
        </Alert>
      ) : null}

      <Card>
        <div className={styles.appFilterGrid}>
          <FormField
            id="admin-app-search"
            label={dict.adminPortal.applications.searchLabel}
          >
            <TextInput
              id="admin-app-search"
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setRequestedPage(1);
              }}
              placeholder={dict.adminPortal.applications.searchPlaceholder}
            />
          </FormField>

          <FormField
            id="admin-app-programme"
            label={dict.adminPortal.applications.programmeFilterLabel}
          >
            <SelectInput
              id="admin-app-programme"
              value={programmeCode}
              onChange={(event) => {
                setProgrammeCode(event.target.value);
                setRequestedPage(1);
              }}
            >
              <option value="all">
                {dict.adminPortal.applications.allProgrammesOption}
              </option>
              {programmes.map((programme) => (
                <option
                  key={programme.programmeCode}
                  value={programme.programmeCode}
                >
                  {locale === "mr" ? programme.nameMr : programme.nameEn}
                </option>
              ))}
            </SelectInput>
          </FormField>

          <FormField
            id="admin-app-course"
            label={dict.adminPortal.applications.courseFilterLabel}
          >
            <SelectInput
              id="admin-app-course"
              value={courseSlug}
              onChange={(event) => {
                setCourseSlug(event.target.value);
                setRequestedPage(1);
              }}
            >
              <option value="all">
                {dict.adminPortal.applications.allCoursesOption}
              </option>
              {courses.map((course) => (
                <option key={course.slug} value={course.slug}>
                  {numberFormatter.format(course.srNo)}. {course.courseName}
                </option>
              ))}
            </SelectInput>
          </FormField>

          <FormField
            id="admin-app-status"
            label={dict.adminPortal.applications.statusFilterLabel}
          >
            <SelectInput
              id="admin-app-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as AdminApplicationStatusFilter);
                setRequestedPage(1);
              }}
            >
              <option value="ALL">
                {dict.adminPortal.applications.allStatusesOption}
              </option>
              {(
                ["SUBMITTED", "UNDER_REVIEW", "ACCEPTED", "REJECTED"] as const
              ).map((code) => {
                const cfg = getApplicationStatusConfig(code);
                return (
                  <option key={code} value={code}>
                    {locale === "mr" ? cfg.labelMr : cfg.labelEn}
                  </option>
                );
              })}
            </SelectInput>
          </FormField>
        </div>

        <div className={styles.appFilterGrid} style={{ marginTop: "var(--smkc-space-3)" }}>
          <FormField
            id="admin-app-date"
            label={dict.adminPortal.applications.dateFilterLabel}
          >
            <SelectInput
              id="admin-app-date"
              value={appliedDateIso}
              onChange={(event) => {
                setAppliedDateIso(event.target.value);
                setRequestedPage(1);
              }}
            >
              <option value="all">
                {dict.adminPortal.applications.allDatesOption}
              </option>
              {availableDates.map(([iso, label]) => (
                <option key={iso} value={iso}>
                  {label} ({iso})
                </option>
              ))}
            </SelectInput>
          </FormField>

          <FormField
            id="admin-app-sort-field"
            label={dict.adminPortal.applications.sortFieldLabel}
          >
            <SelectInput
              id="admin-app-sort-field"
              value={sortBy}
              onChange={(event) => {
                setSortBy(event.target.value as AdminApplicationSortField);
                setRequestedPage(1);
              }}
            >
              <option value="date">
                {dict.adminPortal.applications.sortDateOption}
              </option>
              <option value="reference">
                {dict.adminPortal.applications.sortRefOption}
              </option>
              <option value="course">
                {dict.adminPortal.applications.sortCourseOption}
              </option>
              <option value="status">
                {dict.adminPortal.applications.sortStatusOption}
              </option>
            </SelectInput>
          </FormField>

          <FormField
            id="admin-app-sort-direction"
            label={dict.adminPortal.applications.sortDirectionLabel}
          >
            <SelectInput
              id="admin-app-sort-direction"
              value={sortDirection}
              onChange={(event) => {
                setSortDirection(event.target.value as AdminSortDirection);
                setRequestedPage(1);
              }}
            >
              <option value="desc">
                {dict.adminPortal.applications.sortDescOption}
              </option>
              <option value="asc">
                {dict.adminPortal.applications.sortAscOption}
              </option>
            </SelectInput>
          </FormField>

          <FormField
            id="admin-app-page-size"
            label={dict.adminPortal.applications.pageSizeLabel}
          >
            <SelectInput
              id="admin-app-page-size"
              value={String(pageSize)}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setRequestedPage(1);
              }}
            >
              <option value="10">10</option>
              <option value="4">4</option>
              <option value="2">2</option>
            </SelectInput>
          </FormField>
        </div>

        <div className={styles.toolbarRow}>
          <span
            style={{
              fontSize: "var(--smkc-font-size-xs)",
              color: "var(--smkc-text-secondary)",
              fontWeight: 600,
            }}
          >
            {dict.adminPortal.applications.showingSummaryPrefix}{" "}
            {numberFormatter.format(paginated.items.length)}{" "}
            {dict.adminPortal.applications.showingSummaryOf}{" "}
            {numberFormatter.format(filtered.length)}{" "}
            {dataMode === "external-api"
              ? locale === "mr" ? "नोंदी" : "records"
              : dict.adminPortal.applications.showingSummarySuffix}
          </span>

          <Button variant="outline" onClick={resetAllFilters}>
            {dict.adminPortal.applications.resetFiltersButton}
          </Button>
        </div>
      </Card>

      {selectedApplication ? (
        <section
          className={styles.detailDrawerCard}
          aria-labelledby="admin-application-summary-title"
        >
          <div className={styles.previewBannerTop}>
            <div>
              <h2
                id="admin-application-summary-title"
                style={{
                  margin: 0,
                  fontSize: "var(--smkc-font-size-lg)",
                  color: "var(--smkc-text-primary)",
                }}
              >
                {dict.adminPortal.applications.summaryTitle}:{" "}
                <span style={{ fontFamily: "monospace" }}>
                  {selectedApplication.applicationNumber}
                </span>
              </h2>
              <p
                style={{
                  margin: "2px 0 0 0",
                  fontSize: "var(--smkc-font-size-xs)",
                  color: "var(--smkc-text-secondary)",
                }}
              >
                {dict.adminPortal.applications.summaryReadOnlyNote}
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <StatusBadge variant="pending">
                {dataMode === "external-api"
                  ? locale === "mr"
                    ? "थेट डेटाबेस नोंद"
                    : "LIVE DATABASE RECORD"
                  : dict.adminPortal.applications.summarySyntheticBadge}
              </StatusBadge>
              <Button variant="secondary" onClick={() => setSelectedRef("")}>
                {dict.adminPortal.applications.closeSummaryButton}
              </Button>
            </div>
          </div>

          <dl className={styles.summaryKvGrid}>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.applications.summaryApplicantLabel}</dt>
              <dd>{selectedApplication.syntheticApplicantName}</dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.applications.summaryProgrammeLabel}</dt>
              <dd>
                {selectedProgramme
                  ? locale === "mr"
                    ? selectedProgramme.nameMr
                    : selectedProgramme.nameEn
                  : selectedApplication.programmeCode}
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.applications.summaryCourseLabel}</dt>
              <dd>
                {selectedApplication.courseName} ({selectedApplication.courseCode})
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.applications.summaryDateLabel}</dt>
              <dd>
                {locale === "mr"
                  ? selectedApplication.appliedDateMr
                  : selectedApplication.appliedDateEn}
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.applications.summaryCityLabel}</dt>
              <dd>
                {(locale === "mr"
                  ? selectedApplication.claimedCityMr
                  : selectedApplication.claimedCityEn) ??
                  dict.adminPortal.applications.cityUnknownLabel}
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.applications.summaryStatusLabel}</dt>
              <dd>
                <ApplicationStatusBadge
                  status={selectedApplication.status}
                  locale={locale}
                />
              </dd>
            </div>
          </dl>

          {selectedApplication.status === "REJECTED" &&
          (selectedApplication.rejectionReasonMr ||
            selectedApplication.rejectionReasonEn) ? (
            <Alert
              variant="error"
              title={dataMode === "external-api"
                ? dict.adminPortal.applications.summaryRejectionTitle
                : `${dict.adminPortal.applications.summaryRejectionTitle} (${dict.adminPortal.applications.summaryRejectionSyntheticTag})`}
            >
              {locale === "mr"
                ? selectedApplication.rejectionReasonMr
                : selectedApplication.rejectionReasonEn}
            </Alert>
          ) : null}

          <Card>
            <CardHeader title={dict.adminPortal.applications.summaryDocumentsTitle} />
            <p
              style={{
                margin: 0,
                fontSize: "var(--smkc-font-size-xs)",
                color: "var(--smkc-text-secondary)",
              }}
            >
              {dict.adminPortal.applications.summaryDocumentsNote}
            </p>
          </Card>

          <div>
            <h3
              style={{
                margin: "0 0 0.75rem 0",
                fontSize: "var(--smkc-font-size-sm)",
                color: "var(--smkc-text-primary)",
              }}
            >
              {dict.adminPortal.applications.summaryTimelineTitle}
            </h3>
            <ApplicationStatusTimeline
              history={selectedApplication.history}
              locale={locale}
              dict={dict}
            />
          </div>
        </section>
      ) : null}

      <Card elevated>
        {paginated.items.length === 0 ? (
          <div style={{ padding: "1.5rem", textAlign: "center" }}>
            <h2 style={{ margin: "0 0 0.5rem 0", fontSize: "var(--smkc-font-size-md)" }}>
              {dict.adminPortal.applications.emptyTitle}
            </h2>
            <p
              style={{
                margin: "0 0 1rem 0",
                fontSize: "var(--smkc-font-size-sm)",
                color: "var(--smkc-text-secondary)",
              }}
            >
              {dict.adminPortal.applications.emptyBody}
            </p>
            <Button variant="outline" onClick={resetAllFilters}>
              {dict.adminPortal.applications.resetFiltersButton}
            </Button>
          </div>
        ) : (
          <>
            <DataTable
              caption={dict.adminPortal.applications.tableCaption}
              columns={columns}
              rows={paginated.items}
              getRowKey={(row) => row.applicationNumber}
              emptyLabel={dict.adminPortal.applications.emptyTitle}
            />

            <div className={styles.paginationRow}>
              <span
                style={{
                  fontSize: "var(--smkc-font-size-xs)",
                  color: "var(--smkc-text-secondary)",
                  fontWeight: 600,
                }}
              >
                {dict.adminPortal.applications.pageIndicatorPrefix}{" "}
                {numberFormatter.format(paginated.currentPage)}{" "}
                {dict.adminPortal.applications.pageIndicatorOf}{" "}
                {numberFormatter.format(paginated.totalPages)}
              </span>

              <div style={{ display: "flex", gap: "0.5rem" }}>
                <Button
                  variant="outline"
                  disabled={paginated.currentPage <= 1}
                  onClick={() =>
                    setRequestedPage(Math.max(1, paginated.currentPage - 1))
                  }
                >
                  {dict.adminPortal.applications.prevPageButton}
                </Button>
                <Button
                  variant="outline"
                  disabled={paginated.currentPage >= paginated.totalPages}
                  onClick={() =>
                    setRequestedPage(
                      Math.min(paginated.totalPages, paginated.currentPage + 1)
                    )
                  }
                >
                  {dict.adminPortal.applications.nextPageButton}
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
