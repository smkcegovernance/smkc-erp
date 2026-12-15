"use client";

import Link from "next/link";
import { BackNavigation } from "@/components/common/BackNavigation";
import { Card, CardHeader } from "@/components/common/Card";
import { DataTable, type TableColumn } from "@/components/common/DataTable";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import type { ProgrammeMasterSummary } from "@/types/admin";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { useOptionalAdminMockState } from "./AdminMockStateProvider";

interface ProgrammeMasterTableProps {
  rows: readonly ProgrammeMasterSummary[];
  locale: SupportedLocale;
  dict: TranslationDictionary;
  dataMode?: "mock" | "external-api";
}

export function ProgrammeMasterTable({
  rows: initialRows,
  locale,
  dict,
  dataMode = "mock",
}: ProgrammeMasterTableProps) {
  const mockState = useOptionalAdminMockState();
  const rows = mockState ? mockState.programmeSummaries : initialRows;
  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  function getProgrammeTypeLabel(type: ProgrammeMasterSummary["type"]): string {
    switch (type) {
      case "skill_training":
        return dict.adminPortal.programmes.typeSkillTraining;
      case "competition":
        return dict.adminPortal.programmes.typeCompetition;
      case "municipal_initiative":
        return dict.adminPortal.programmes.typeInitiative;
    }
  }

  const columns: readonly TableColumn<ProgrammeMasterSummary>[] = [
    {
      key: "code",
      header: dict.adminPortal.programmes.colCode,
      render: (row) => (
        <span style={{ fontFamily: "monospace", fontWeight: 700 }}>
          {row.programmeCode}
        </span>
      ),
    },
    {
      key: "name",
      header: dict.adminPortal.programmes.colName,
      render: (row) => (
        <div>
          <div style={{ fontWeight: 700, color: "var(--smkc-text-primary)" }}>
            {locale === "mr" ? row.nameMr : row.nameEn}
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--smkc-text-secondary)" }}>
            {locale === "mr" ? row.nameEn : row.nameMr}
          </div>
        </div>
      ),
    },
    {
      key: "type",
      header: dict.adminPortal.programmes.colType,
      render: (row) => getProgrammeTypeLabel(row.type),
    },
    {
      key: "department",
      header: dict.adminPortal.programmes.colDepartment,
      render: (row) =>
        locale === "mr" ? row.departmentMr : row.departmentEn,
    },
    {
      key: "courses",
      header: dict.adminPortal.programmes.colCourses,
      render: (row) => numberFormatter.format(row.courseCount),
    },
    {
      key: "capacity",
      header: dict.adminPortal.programmes.colCapacity,
      render: (row) => numberFormatter.format(row.totalListedCapacity),
    },
    {
      key: "apps",
      header:
        dataMode === "external-api"
          ? locale === "mr"
            ? "अर्ज"
            : "Applications"
          : dict.adminPortal.programmes.colApplications,
      render: (row) => numberFormatter.format(row.syntheticApplicationCount),
    },
    {
      key: "status",
      header: dict.adminPortal.programmes.colStatus,
      render: (row) => (
        <StatusBadge variant={row.registrationStatus === "OPEN" ? "open" : "pending"}>
          {row.registrationStatus === "OPEN"
            ? locale === "mr"
              ? "नोंदणी सुरू"
              : "Registration Open"
            : dict.catalogue.card.registrationNotOpen}
        </StatusBadge>
      ),
    },
    {
      key: "actions",
      header: dict.adminPortal.programmes.colActions,
      render: (row) => (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
          <Link
            href={`/admin/courses?lang=${locale}`}
            className={`${ui.btn} ${ui.btnOutline}`}
            style={{ minHeight: "34px", padding: "0.3rem 0.65rem", fontSize: "0.75rem" }}
          >
            {dict.adminPortal.programmes.viewCoursesButton}
          </Link>
          <Link
            href={`/admin/applications?programme=${row.programmeCode}&lang=${locale}`}
            className={`${ui.btn} ${ui.btnOutline}`}
            style={{ minHeight: "34px", padding: "0.3rem 0.65rem", fontSize: "0.75rem" }}
          >
            {dict.adminPortal.programmes.viewApplicationsButton}
          </Link>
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
        eyebrow={dict.adminPortal.programmes.eyebrow}
        title={dict.adminPortal.programmes.title}
        subtitle={dict.adminPortal.programmes.subtitle}
      />

      <Card elevated>
        <DataTable
          caption={dict.adminPortal.programmes.tableCaption}
          columns={columns}
          rows={rows}
          getRowKey={(row) => row.programmeCode}
          emptyLabel={dict.adminPortal.programmes.emptyLabel}
        />
      </Card>

      <Card>
        <CardHeader title={dict.adminPortal.programmes.scalabilityTitle} />
        <Alert variant="info">{dict.adminPortal.programmes.scalabilityBody}</Alert>
      </Card>
    </div>
  );
}
