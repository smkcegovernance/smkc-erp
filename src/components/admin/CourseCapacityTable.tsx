import Link from "next/link";
import { Card, CardHeader } from "@/components/common/Card";
import { DataTable, type TableColumn } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/Feedback";
import ui from "@/components/common/ui.module.css";
import type { CourseApplicationStatRow } from "@/types/admin";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";

interface CourseCapacityTableProps {
  rows: readonly CourseApplicationStatRow[];
  courseLabelsMr: ReadonlyMap<string, string>;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function CourseCapacityTable({
  rows,
  courseLabelsMr,
  locale,
  dict,
}: CourseCapacityTableProps) {
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  const columns: readonly TableColumn<CourseApplicationStatRow>[] = [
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
      key: "courseName",
      header: dict.adminPortal.courses.colCourseName,
      render: (row) => {
        const mrLabel = courseLabelsMr.get(row.slug);
        return (
          <div>
            <div style={{ fontWeight: 700, color: "var(--smkc-text-primary)" }}>
              {row.courseName}
            </div>
            {locale === "mr" && mrLabel ? (
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "var(--smkc-text-secondary)",
                }}
              >
                {mrLabel}
              </div>
            ) : null}
          </div>
        );
      },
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
        const remainingSeats = Math.max(
          0,
          row.applicationLimit - row.receivedCount
        );
        return `${numberFormatter.format(remainingSeats)} / ${numberFormatter.format(row.applicationLimit)}`;
      },
    },
    {
      key: "received",
      header: dict.adminPortal.courses.colReceivedApps,
      render: (row) => (
        <span style={{ fontWeight: row.receivedCount > 0 ? 700 : 500 }}>
          {numberFormatter.format(row.receivedCount)}
        </span>
      ),
    },
    {
      key: "pending",
      header: dict.adminPortal.courses.colPendingScrutiny,
      render: (row) => numberFormatter.format(row.pendingScrutinyCount),
    },
    {
      key: "status",
      header: dict.adminPortal.courses.colStatus,
      render: (row) => {
        const isOpen = row.registrationStatus === "OPEN";
        return (
          <StatusBadge variant={isOpen ? "open" : "pending"}>
            {isOpen
              ? locale === "mr"
                ? "नोंदणी सुरू"
                : "Registration Open"
              : row.programmeRegistrationOpen === false
                ? locale === "mr"
                  ? "कार्यक्रम बंद"
                  : "Programme Closed"
                : locale === "mr"
                  ? "अभ्यासक्रम बंद"
                  : "Course Closed"}
          </StatusBadge>
        );
      },
    },
    {
      key: "actions",
      header: dict.adminPortal.courses.colActions,
      render: (row) => (
        <Link
          href={`/admin/applications?course=${row.slug}&lang=${locale}`}
          className={`${ui.btn} ${ui.btnOutline}`}
          style={{ minHeight: "34px", padding: "0.3rem 0.65rem", fontSize: "0.75rem" }}
        >
          {dict.adminPortal.courses.filterApplicationsButton}
        </Link>
      ),
    },
  ];

  return (
    <Card>
      <CardHeader
        title={dict.adminPortal.dashboard.capacityTableTitle}
        badge={
          <Link
            href={`/admin/courses?lang=${locale}`}
            className={`${ui.btn} ${ui.btnOutline}`}
            style={{ minHeight: "34px", padding: "0.3rem 0.7rem", fontSize: "0.75rem" }}
          >
            {dict.adminPortal.dashboard.viewAllCoursesLink}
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
        {dict.adminPortal.dashboard.capacityTableSubtitle}
      </p>

      <DataTable
        caption={dict.adminPortal.dashboard.capacityTableTitle}
        columns={columns}
        rows={rows}
        getRowKey={(row) => row.courseCode}
        emptyLabel={dict.adminPortal.courses.emptyTitle}
      />
    </Card>
  );
}
