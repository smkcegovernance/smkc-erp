"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/common/Button";
import { Card, CardHeader } from "@/components/common/Card";
import { StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import { ApplicationStatusBadge } from "@/components/public/ApplicationStatusBadge";
import type {
  AdminDashboardMetrics,
  CourseApplicationStatRow,
} from "@/types/admin";
import type { ApplicationTrackingRecord } from "@/types/application-status";
import type { CourseDetailViewModel } from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import type { ProgrammeDefinition } from "@/types/programme";
import { useOptionalAdminMockState } from "./AdminMockStateProvider";
import styles from "./AdminPortal.module.css";
import { ApplicationStatusChart } from "./ApplicationStatusChart";
import { CourseCapacityTable } from "./CourseCapacityTable";
import { DashboardMetricCard } from "./DashboardMetricCard";
import { ProgrammeSelector } from "./ProgrammeSelector";

interface AdminDashboardViewProps {
  locale: SupportedLocale;
  dict: TranslationDictionary;
  programmes: readonly ProgrammeDefinition[];
  courses: readonly CourseDetailViewModel[];
  applications: readonly ApplicationTrackingRecord[];
  metrics: AdminDashboardMetrics;
  courseStats: readonly CourseApplicationStatRow[];
  dataMode?: "mock" | "external-api";
}

export function AdminDashboardView({
  locale,
  dict,
  programmes,
  courses,
  applications: initialApplications,
  metrics: initialMetrics,
  courseStats: initialCourseStats,
  dataMode = "mock",
}: AdminDashboardViewProps) {
  const mockState = useOptionalAdminMockState();
  const activeProgrammeCode = initialMetrics.selectedProgramme.programmeCode;
  const metrics = mockState
    ? mockState.getMetricsForProgramme(activeProgrammeCode)
    : initialMetrics;
  const courseStats = mockState
    ? mockState.getCourseStatsForProgramme(activeProgrammeCode)
    : initialCourseStats;
  const applications = mockState
    ? mockState.trackingRecords
    : initialApplications;

  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  const selectedProgramme = metrics.selectedProgramme;
  const programmeName =
    locale === "mr" ? selectedProgramme.nameMr : selectedProgramme.nameEn;
  const departmentName =
    locale === "mr"
      ? selectedProgramme.departmentMr
      : selectedProgramme.departmentEn;

  const courseLabelsMr = new Map(
    courses.map((course) => [course.slug, course.courseLabelMr])
  );
  const programmeRegistrationOpen =
    dataMode === "external-api"
      ? courseStats.some((row) => row.registrationStatus === "OPEN")
      : false;

  const maxReceivedInCourse = Math.max(
    1,
    ...courseStats.map((row) => row.receivedCount)
  );
  const topCoursesWithApps = [...courseStats]
    .sort((a, b) => b.receivedCount - a.receivedCount || a.srNo - b.srNo)
    .slice(0, 6);

  const recentApplications = [...applications]
    .filter((app) => app.programmeCode === selectedProgramme.programmeCode)
    .sort((a, b) =>
      (b.appliedDateIso ?? "").localeCompare(a.appliedDateIso ?? "")
    );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--smkc-space-5)" }}>
      <PageHeading
        eyebrow={dict.adminPortal.dashboard.eyebrow}
        title={dict.adminPortal.dashboard.title}
        subtitle={dataMode === "external-api"
          ? locale === "mr"
            ? "Oracle डेटाबेसमधील थेट अर्ज, क्षमता आणि स्थिती सारांश."
            : "Live application, capacity, and status summary from the Oracle database."
          : dict.adminPortal.dashboard.subtitle}
        actions={
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
            {mockState?.hasSessionModifications ? (
              <Button
                variant="secondary"
                onClick={() => mockState.resetDemonstration()}
              >
                {dict.adminPortal.scrutiny.resetDemoButton}
              </Button>
            ) : null}
            <StatusBadge variant={programmeRegistrationOpen ? "open" : "pending"}>
              {programmeRegistrationOpen
                ? locale === "mr"
                  ? "कार्यक्रम नोंदणी सुरू"
                  : "Programme Registration Open"
                : dict.adminPortal.dashboard.registrationNotOpenBadge}
            </StatusBadge>
          </div>
        }
      />

      <Card>
        <div className={styles.twoColPanels}>
          <Suspense fallback={null}>
            <ProgrammeSelector
              programmes={programmes}
              selectedProgrammeCode={selectedProgramme.programmeCode}
              locale={locale}
              label={dict.adminPortal.dashboard.programmeSelectorLabel}
              hint={dict.adminPortal.dashboard.programmeSelectorHint}
            />
          </Suspense>

          <dl className={styles.summaryKvGrid}>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.dashboard.selectedProgrammeLabel}</dt>
              <dd>{programmeName}</dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.dashboard.departmentLabel}</dt>
              <dd>{departmentName}</dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{dict.adminPortal.dashboard.registrationStateLabel}</dt>
              <dd>
                {programmeRegistrationOpen
                  ? locale === "mr"
                    ? "नोंदणी सुरू"
                    : "Registration Open"
                  : dict.catalogue.card.registrationNotOpen}
              </dd>
            </div>
          </dl>
        </div>
      </Card>

      <section
        className={styles.metricsGrid}
        aria-label={dict.adminPortal.dashboard.title}
      >
        <DashboardMetricCard
          label={dict.adminPortal.dashboard.kpiProgrammesLabel}
          value={numberFormatter.format(metrics.totalConfiguredProgrammes)}
          subnote={dict.adminPortal.dashboard.kpiProgrammesSub}
          accent="red"
        />
        <DashboardMetricCard
          label={dict.adminPortal.dashboard.kpiCoursesLabel}
          value={numberFormatter.format(metrics.totalCoursesForProgramme)}
          subnote={dict.adminPortal.dashboard.kpiCoursesSub}
          accent="gold"
        />
        <DashboardMetricCard
          label={dict.adminPortal.dashboard.kpiCapacityLabel}
          value={numberFormatter.format(metrics.totalListedCapacity)}
          subnote={dict.adminPortal.dashboard.kpiCapacitySub}
          accent="red"
        />
        <DashboardMetricCard
          label={dataMode === "external-api"
            ? locale === "mr" ? "अर्ज" : "Applications"
            : dict.adminPortal.dashboard.kpiApplicationsLabel}
          value={numberFormatter.format(metrics.totalSyntheticApplications)}
          subnote={`${dataMode === "external-api" ? (locale === "mr" ? "Oracle डेटाबेस नोंदी" : "Oracle database records") : dict.adminPortal.dashboard.kpiApplicationsSub} · ${dict.adminPortal.dashboard.kpiPendingScrutinyNote}: ${numberFormatter.format(metrics.pendingScrutinyCount)}`}
          accent="gold"
        />
      </section>

      <section
        className={styles.metricsGrid}
        aria-label={dict.adminPortal.dashboard.statusChartTitle}
      >
        <DashboardMetricCard
          label={dataMode === "external-api"
            ? locale === "mr" ? "सबमिट केलेले" : "Submitted"
            : dict.adminPortal.dashboard.kpiSubmittedLabel}
          value={numberFormatter.format(metrics.submittedCount)}
          subnote={dataMode === "external-api" ? (locale === "mr" ? "Oracle डेटाबेस" : "Oracle database") : dict.adminPortal.dashboard.syntheticMetricNote}
        />
        <DashboardMetricCard
          label={dataMode === "external-api"
            ? locale === "mr" ? "पडताळणीखाली" : "Under Review"
            : dict.adminPortal.dashboard.kpiUnderReviewLabel}
          value={numberFormatter.format(metrics.underReviewCount)}
          subnote={dataMode === "external-api" ? (locale === "mr" ? "Oracle डेटाबेस" : "Oracle database") : dict.adminPortal.dashboard.syntheticMetricNote}
          accent="gold"
        />
        <DashboardMetricCard
          label={dataMode === "external-api"
            ? locale === "mr" ? "मंजूर" : "Accepted"
            : dict.adminPortal.dashboard.kpiAcceptedLabel}
          value={numberFormatter.format(metrics.acceptedCount)}
          subnote={dataMode === "external-api" ? (locale === "mr" ? "Oracle डेटाबेस" : "Oracle database") : dict.adminPortal.dashboard.syntheticMetricNote}
        />
        <DashboardMetricCard
          label={dataMode === "external-api"
            ? locale === "mr" ? "नामंजूर" : "Rejected"
            : dict.adminPortal.dashboard.kpiRejectedLabel}
          value={numberFormatter.format(metrics.rejectedCount)}
          subnote={dataMode === "external-api" ? (locale === "mr" ? "Oracle डेटाबेस" : "Oracle database") : dict.adminPortal.dashboard.syntheticMetricNote}
          accent="gold"
        />
      </section>

      <div className={styles.twoColPanels}>
        <ApplicationStatusChart metrics={metrics} locale={locale} dict={dict} />

        <Card elevated>
          <CardHeader
            title={dict.adminPortal.dashboard.courseChartTitle}
            badge={
              <StatusBadge variant="pending">
                {numberFormatter.format(metrics.totalCoursesForProgramme)}{" "}
                {dict.homepage.coursesLabel}
              </StatusBadge>
            }
          />
          <p
            style={{
              margin: "0 0 var(--smkc-space-3) 0",
              fontSize: "var(--smkc-font-size-xs)",
              color: "var(--smkc-text-secondary)",
            }}
          >
            {dict.adminPortal.dashboard.courseChartSubtitle}
          </p>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "var(--smkc-space-2)",
            }}
          >
            {topCoursesWithApps.map((row) => {
              const barPct =
                row.receivedCount > 0
                  ? Math.max(12, Math.round((row.receivedCount / maxReceivedInCourse) * 100))
                  : 0;

              return (
                <div key={row.courseCode} className={styles.courseBarRow}>
                  <div className={styles.courseBarTop}>
                    <strong style={{ color: "var(--smkc-text-primary)" }}>
                      {numberFormatter.format(row.srNo)}. {row.courseName}
                    </strong>
                    <span style={{ color: "var(--smkc-text-secondary)", fontWeight: 700 }}>
                      {numberFormatter.format(row.receivedCount)} /{" "}
                      {numberFormatter.format(row.seatCapacity)}
                    </span>
                  </div>
                  <div className={styles.courseBarTrack} aria-hidden="true">
                    <div
                      className={styles.courseBarFill}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <p
            style={{
              margin: "var(--smkc-space-3) 0 0 0",
              fontSize: "0.72rem",
              color: "var(--smkc-text-muted)",
            }}
          >
            {dict.adminPortal.dashboard.courseChartSummaryNote}
          </p>
        </Card>
      </div>

      <Card>
        <CardHeader
          title={dataMode === "external-api"
            ? locale === "mr" ? "अलीकडील अर्ज" : "Recent Applications"
            : dict.adminPortal.dashboard.recentAppsTitle}
          badge={
            <Link
              href={`/admin/applications?lang=${locale}`}
              className={`${ui.btn} ${ui.btnOutline}`}
              style={{ minHeight: "34px", padding: "0.3rem 0.7rem", fontSize: "0.75rem" }}
            >
              {dict.adminPortal.dashboard.viewAllAppsLink}
            </Link>
          }
        />
        <p
          style={{
            margin: "0 0 var(--smkc-space-3) 0",
            fontSize: "var(--smkc-font-size-xs)",
            color: "var(--smkc-text-secondary)",
          }}
        >
          {dataMode === "external-api"
            ? locale === "mr"
              ? "Oracle डेटाबेसमधील अलीकडील अर्ज नोंदी."
              : "Recent application records from the Oracle database."
            : dict.adminPortal.dashboard.recentAppsSubtitle}
        </p>

        <ul className={styles.legendList}>
          {recentApplications.map((app) => (
            <li key={app.applicationNumber} className={styles.legendRow}>
              <div>
                <div style={{ fontWeight: 700, color: "var(--smkc-text-primary)" }}>
                  <span style={{ fontFamily: "monospace" }}>
                    {app.applicationNumber}
                  </span>{" "}
                  — {app.syntheticApplicantName}
                </div>
                <div style={{ color: "var(--smkc-text-secondary)", marginTop: "2px" }}>
                  {app.courseName} ({app.courseCode}) ·{" "}
                  {locale === "mr" ? app.appliedDateMr : app.appliedDateEn}
                </div>
              </div>
              <div className={styles.headerRight}>
                <ApplicationStatusBadge status={app.status} locale={locale} />
                <Link
                  href={`/admin/applications/${app.applicationNumber}?lang=${locale}`}
                  className={`${ui.btn} ${ui.btnOutline}`}
                  style={{ minHeight: "34px", padding: "0.3rem 0.65rem", fontSize: "0.75rem" }}
                >
                  {app.status === "SUBMITTED" || app.status === "UNDER_REVIEW"
                    ? dict.adminPortal.applications.scrutinizeButton
                    : dict.adminPortal.applications.viewApplicationButton}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <CourseCapacityTable
        rows={courseStats}
        courseLabelsMr={courseLabelsMr}
        locale={locale}
        dict={dict}
      />

      <section aria-label={dict.adminPortal.dashboard.quickLinksTitle}>
        <div className={styles.moduleGrid}>
          <Card>
            <CardHeader title={dict.adminPortal.dashboard.quickProgrammesTitle} />
            <p
              style={{
                margin: "0 0 var(--smkc-space-3) 0",
                fontSize: "var(--smkc-font-size-sm)",
                color: "var(--smkc-text-secondary)",
              }}
            >
              {dict.adminPortal.dashboard.quickProgrammesBody}
            </p>
            <Link
              href={`/admin/programmes?lang=${locale}`}
              className={`${ui.btn} ${ui.btnOutline}`}
            >
              {dict.adminPortal.nav.programmes}
            </Link>
          </Card>

          <Card>
            <CardHeader title={dict.adminPortal.dashboard.quickCoursesTitle} />
            <p
              style={{
                margin: "0 0 var(--smkc-space-3) 0",
                fontSize: "var(--smkc-font-size-sm)",
                color: "var(--smkc-text-secondary)",
              }}
            >
              {dict.adminPortal.dashboard.quickCoursesBody}
            </p>
            <Link
              href={`/admin/courses?lang=${locale}`}
              className={`${ui.btn} ${ui.btnOutline}`}
            >
              {dict.adminPortal.nav.courses}
            </Link>
          </Card>

          <Card>
            <CardHeader title={dict.adminPortal.dashboard.quickApplicationsTitle} />
            <p
              style={{
                margin: "0 0 var(--smkc-space-3) 0",
                fontSize: "var(--smkc-font-size-sm)",
                color: "var(--smkc-text-secondary)",
              }}
            >
              {dict.adminPortal.dashboard.quickApplicationsBody}
            </p>
            <Link
              href={`/admin/applications?lang=${locale}`}
              className={`${ui.btn} ${ui.btnPrimary}`}
            >
              {dict.adminPortal.nav.applications}
            </Link>
          </Card>
        </div>
      </section>
    </div>
  );
}
