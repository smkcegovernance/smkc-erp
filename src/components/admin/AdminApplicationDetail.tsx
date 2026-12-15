"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BackNavigation } from "@/components/common/BackNavigation";
import { Button } from "@/components/common/Button";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import { ApplicationStatusBadge } from "@/components/public/ApplicationStatusBadge";
import { PROGRAMME_DECLARATION_CONFIG } from "@/config/application-form.config";
import { getConfiguredProgrammeByCode } from "@/config/programme.config";
import { computeScrutinySummary } from "@/lib/admin/scrutiny-logic";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import type { AdminScrutinyRecord } from "@/types/scrutiny";
import { ApplicantInformationPanel } from "./ApplicantInformationPanel";
import { ApplicationDecisionHistory } from "./ApplicationDecisionHistory";
import { ApplicationDecisionPanel } from "./ApplicationDecisionPanel";
import { useOptionalAdminMockState } from "./AdminMockStateProvider";
import styles from "./AdminPortal.module.css";
import { DocumentVerificationPanel } from "./DocumentVerificationPanel";
import { EligibilityVerificationPanel } from "./EligibilityVerificationPanel";
import { ScrutinySummary } from "./ScrutinySummary";

interface AdminApplicationDetailProps {
  initialRecord: AdminScrutinyRecord;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  dataMode?: "mock" | "external-api";
}

export function AdminApplicationDetail({
  initialRecord,
  locale,
  dict,
  dataMode = "mock",
}: AdminApplicationDetailProps) {
  const router = useRouter();
  const mockState = useOptionalAdminMockState();
  const [showUnsavedLeavePrompt, setShowUnsavedLeavePrompt] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [mutationError, setMutationError] = useState<{
    message: string;
    correlationId?: string;
  } | null>(null);

  const record =
    dataMode === "external-api"
      ? initialRecord
      : (mockState?.getRecordByReference(
          initialRecord.tracking.applicationNumber
        ) ?? initialRecord);

  const s = dict.adminPortal.scrutiny;
  const refNumber = record.tracking.applicationNumber;
  const programme = getConfiguredProgrammeByCode(record.tracking.programmeCode);
  const summary = computeScrutinySummary(record);
  const isEditable = record.tracking.status === "UNDER_REVIEW";

  const numberFormatter = new Intl.NumberFormat(
    locale === "mr" ? "mr-IN" : "en-IN"
  );

  // Build safe filter-restoring return path (no remarks, PII, or rejection text in URL)
  const savedFilters = mockState?.savedListFilters;
  const returnQuery = new URLSearchParams();
  returnQuery.set("lang", locale);
  if (savedFilters?.status && savedFilters.status !== "ALL") {
    returnQuery.set("status", savedFilters.status);
  }
  if (savedFilters?.courseSlug && savedFilters.courseSlug !== "all") {
    returnQuery.set("course", savedFilters.courseSlug);
  }
  if (savedFilters?.programmeCode && savedFilters.programmeCode !== "all") {
    returnQuery.set("programme", savedFilters.programmeCode);
  }
  const backHref = `/admin/applications?${returnQuery.toString()}`;

  const needsUnsavedConfirm =
    dataMode === "mock" &&
    record.tracking.status === "UNDER_REVIEW" &&
    record.isModifiedInSession &&
    !showUnsavedLeavePrompt;

  async function runApiMutation(
    url: string,
    method: "POST" | "PUT",
    body?: Record<string, unknown>
  ) {
    if (isMutating) {
      return;
    }
    setIsMutating(true);
    setMutationError(null);
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: {
          code?: string;
          messageEn?: string;
          messageMr?: string;
          correlationId?: string;
        };
      };
      if (
        res.status === 401 ||
        json.error?.code === "UNAUTHORIZED_OPERATION"
      ) {
        router.push(`/admin/login?lang=${locale}&sessionExpired=1`);
        return;
      }
      if (!res.ok || !json.ok) {
        setMutationError({
          message:
            locale === "mr"
              ? (json.error?.messageMr ?? dict.portalApi.serviceUnavailableBody)
              : (json.error?.messageEn ?? dict.portalApi.serviceUnavailableBody),
          correlationId: json.error?.correlationId,
        });
        return;
      }
      router.refresh();
    } catch {
      setMutationError({ message: dict.portalApi.serviceUnavailableBody });
    } finally {
      setIsMutating(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--smkc-space-4)" }}>
      <div className={styles.scrutinyHeaderActions}>
        <BackNavigation
          href={backHref}
          fallbackHref="/admin/applications"
          currentPath={`/admin/applications/${refNumber}`}
          label={dict.navigationAids.backToApplications}
          locale={locale}
          variant="outline"
          onBeforeNavigate={
            needsUnsavedConfirm
              ? () => {
                  setShowUnsavedLeavePrompt(true);
                  return false;
                }
              : undefined
          }
        />

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
          {mockState?.hasSessionModifications ? (
            <Button
              variant="secondary"
              onClick={() => {
                mockState.resetDemonstration();
                setShowUnsavedLeavePrompt(false);
              }}
            >
              {s.resetDemoButton}
            </Button>
          ) : null}
          <ApplicationStatusBadge
            status={record.tracking.status}
            locale={locale}
          />
        </div>
      </div>

      {showUnsavedLeavePrompt ? (
        <Alert variant="warning" title={s.unsavedLeaveTitle}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <span>{s.unsavedLeaveBody}</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              <BackNavigation
                href={backHref}
                fallbackHref="/admin/applications"
                label={s.confirmLeaveButton}
                locale={locale}
                variant="secondary"
              />
              <Button
                variant="outline"
                onClick={() => setShowUnsavedLeavePrompt(false)}
              >
                {s.stayOnScrutinyButton}
              </Button>
            </div>
          </div>
        </Alert>
      ) : null}

      <PageHeading
        eyebrow={`${s.pageEyebrow} · ${refNumber}`}
        title={s.pageTitle}
        subtitle={`${record.tracking.syntheticApplicantName} · ${record.tracking.courseName} (${record.tracking.courseCode})`}
      />

      <nav
        className={styles.sectionJumpNav}
        aria-label={s.sectionJumpAria}
      >
        <a href="#scrutiny-overview" className={styles.sectionJumpLink}>
          {s.sections.overviewTitle}
        </a>
        <a href="#scrutiny-applicant" className={styles.sectionJumpLink}>
          {s.sections.applicantInfoTitle}
        </a>
        <a href="#scrutiny-eligibility" className={styles.sectionJumpLink}>
          {s.sections.eligibilityTitle}
        </a>
        <a href="#scrutiny-documents" className={styles.sectionJumpLink}>
          {s.sections.documentVerificationTitle}
        </a>
        <a href="#scrutiny-summary" className={styles.sectionJumpLink}>
          {s.sections.scrutinySummaryTitle}
        </a>
        <a href="#scrutiny-decision" className={styles.sectionJumpLink}>
          {s.sections.finalDecisionTitle}
        </a>
        <a href="#scrutiny-history" className={styles.sectionJumpLink}>
          {s.sections.decisionHistoryTitle}
        </a>
      </nav>

      {/* Section 1: Application Overview */}
      <section id="scrutiny-overview" aria-label={s.sections.overviewTitle}>
        <Card elevated>
          <CardHeader
            title={s.sections.overviewTitle}
            badge={
              <StatusBadge variant={dataMode === "external-api" ? "open" : "pending"}>
                {dataMode === "external-api"
                  ? locale === "mr"
                    ? "थेट डेटाबेस नोंद"
                    : "LIVE DATABASE RECORD"
                  : dict.adminPortal.applications.summarySyntheticBadge}
              </StatusBadge>
            }
          />

          {dataMode === "mock" ? (
            <Alert variant="info">{s.overview.devOnlyNotice}</Alert>
          ) : null}

          <dl className={styles.summaryKvGrid} style={{ marginTop: "var(--smkc-space-3)" }}>
            <div className={styles.summaryKvItem}>
              <dt>{s.overview.referenceLabel}</dt>
              <dd style={{ fontFamily: "monospace" }}>{refNumber}</dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{s.overview.programmeLabel}</dt>
              <dd>
                {programme
                  ? locale === "mr"
                    ? programme.nameMr
                    : programme.nameEn
                  : record.tracking.programmeCode}
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{s.overview.courseLabel}</dt>
              <dd>
                {record.tracking.courseName} ({record.tracking.courseCode})
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{s.overview.durationLabel}</dt>
              <dd>
                {locale === "mr"
                  ? record.courseDurationMr
                  : record.courseDurationEn}
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{s.overview.listedCapacityLabel}</dt>
              <dd>
                {numberFormatter.format(record.courseCapacity)}{" "}
                {dict.catalogue.card.seatsUnit} ({s.overview.notLiveCapacityNote})
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{s.overview.receivedDateLabel}</dt>
              <dd>
                {locale === "mr"
                  ? record.tracking.appliedDateMr
                  : record.tracking.appliedDateEn}
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{s.overview.statusLabel}</dt>
              <dd>
                <ApplicationStatusBadge
                  status={record.tracking.status}
                  locale={locale}
                />
              </dd>
            </div>
            <div className={styles.summaryKvItem}>
              <dt>{s.overview.progressLabel}</dt>
              <dd>
                {numberFormatter.format(
                  summary.verifiedCriteria + summary.verifiedDocuments
                )}{" "}
                {s.overview.verifiedProgressUnit} ·{" "}
                {numberFormatter.format(summary.outstandingCount)}{" "}
                {s.overview.outstandingProgressUnit}
              </dd>
            </div>
          </dl>
        </Card>
      </section>

      {/* Sections 2, 3 & 4: Applicant, Residential & Educational Info */}
      <section id="scrutiny-applicant" aria-label={s.sections.applicantInfoTitle}>
        <ApplicantInformationPanel record={record} locale={locale} dict={dict} />
      </section>

      {/* Section 5: Course Eligibility Verification + Driving Legal Note */}
      <section id="scrutiny-eligibility" aria-label={s.sections.eligibilityTitle}>
        <EligibilityVerificationPanel
          items={record.eligibilityItems}
          drivingLegalNoteMr={record.drivingLegalNoteMr}
          drivingLegalNoteEn={record.drivingLegalNoteEn}
          isEditable={isEditable}
          locale={locale}
          dict={dict}
          onChangeItem={(criterionId, status, remarks) => {
            if (dataMode === "external-api") {
              void runApiMutation(
                `/api/bff/admin/applications/${encodeURIComponent(refNumber)}/eligibility/${encodeURIComponent(criterionId)}`,
                "PUT",
                { status, remarks }
              );
              return;
            }
            mockState?.updateCriterion(refNumber, criterionId, status, remarks);
          }}
        />
      </section>

      {/* Section 6: Document Verification + Modal Preview */}
      <section
        id="scrutiny-documents"
        aria-label={s.sections.documentVerificationTitle}
      >
        <DocumentVerificationPanel
          items={record.documentItems}
          isEditable={isEditable}
          locale={locale}
          dict={dict}
          onChangeDocument={(documentId, status, remarks) => {
            if (dataMode === "external-api") {
              void runApiMutation(
                `/api/bff/admin/applications/${encodeURIComponent(refNumber)}/documents/${encodeURIComponent(documentId)}`,
                "PUT",
                { status, remarks }
              );
              return;
            }
            mockState?.updateDocument(refNumber, documentId, status, remarks);
          }}
        />
      </section>

      {/* Section 7: Provisional Declaration & Undertaking */}
      <section aria-label={s.sections.declarationTitle}>
        <Card>
          <CardHeader
            title={s.sections.declarationTitle}
            badge={
              <StatusBadge variant="pending">
                {dict.applicationForm.declarationSection.provisionalBadge}
              </StatusBadge>
            }
          />
          <p
            style={{
              margin: "0 0 0.5rem 0",
              fontSize: "var(--smkc-font-size-xs)",
              color: "var(--smkc-text-secondary)",
            }}
          >
            {locale === "mr"
              ? PROGRAMME_DECLARATION_CONFIG.disclaimerMr
              : PROGRAMME_DECLARATION_CONFIG.disclaimerEn}
          </p>
          <ul
            style={{
              margin: 0,
              paddingLeft: "1.25rem",
              fontSize: "var(--smkc-font-size-xs)",
              display: "flex",
              flexDirection: "column",
              gap: "0.3rem",
            }}
          >
            {(locale === "mr"
              ? PROGRAMME_DECLARATION_CONFIG.statementsMr
              : PROGRAMME_DECLARATION_CONFIG.statementsEn
            ).map((stmt) => (
              <li key={stmt}>{stmt}</li>
            ))}
          </ul>
          <div style={{ marginTop: "0.75rem" }}>
            <StatusBadge variant={record.profile.declarationAccepted ? "open" : "closed"}>
              {record.profile.declarationAccepted
                ? s.summary.declarationAcknowledged
                : s.summary.declarationMissing}
            </StatusBadge>
          </div>
        </Card>
      </section>

      {/* Section 8: Scrutiny Summary */}
      <section id="scrutiny-summary" aria-label={s.sections.scrutinySummaryTitle}>
        <ScrutinySummary record={record} locale={locale} dict={dict} />
      </section>

      {/* Section 9: Final Decision */}
      <section id="scrutiny-decision" aria-label={s.sections.finalDecisionTitle}>
        {mutationError ? (
          <div style={{ marginBottom: "0.75rem" }}>
            <Alert variant="error" title={dict.portalApi.serviceUnavailableTitle}>
              <p style={{ margin: 0 }}>{mutationError.message}</p>
              {mutationError.correlationId ? (
                <p
                  style={{
                    margin: "0.375rem 0 0",
                    fontSize: "0.8125rem",
                    fontFamily: "var(--smkc-font-mono, monospace)",
                  }}
                >
                  {dict.portalApi.correlationIdLabel}{" "}
                  {mutationError.correlationId}
                </p>
              ) : null}
            </Alert>
          </div>
        ) : null}
        <ApplicationDecisionPanel
          record={record}
          locale={locale}
          dict={dict}
          onStartScrutiny={() => {
            if (dataMode === "external-api") {
              void runApiMutation(
                `/api/bff/admin/applications/${encodeURIComponent(refNumber)}/start-scrutiny`,
                "POST"
              );
              return;
            }
            mockState?.startScrutiny(refNumber);
          }}
          onAccept={() => {
            if (dataMode === "external-api") {
              void runApiMutation(
                `/api/bff/admin/applications/${encodeURIComponent(refNumber)}/accept`,
                "POST"
              );
              return;
            }
            mockState?.acceptApplication(refNumber);
          }}
          onReject={(reason) => {
            if (dataMode === "external-api") {
              void runApiMutation(
                `/api/bff/admin/applications/${encodeURIComponent(refNumber)}/reject`,
                "POST",
                { rejectionReason: reason }
              );
              return;
            }
            mockState?.rejectApplication(refNumber, reason);
          }}
        />
      </section>

      {/* Section 10: Synthetic Decision History */}
      <section id="scrutiny-history" aria-label={s.sections.decisionHistoryTitle}>
        <ApplicationDecisionHistory
          entries={record.decisionHistory}
          locale={locale}
          dict={dict}
        />
      </section>
    </div>
  );
}
