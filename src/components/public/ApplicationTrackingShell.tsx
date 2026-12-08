"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/common/Button";
import { Card } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import {
  SYNTHETIC_TRACKING_RECORDS,
  findSyntheticTrackingRecord,
} from "@/mocks/application-fixtures";
import type {
  ApplicationProgressMilestone,
  ApplicationStatusCode,
  ApplicationTrackingRecord,
} from "@/types/application-status";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationFlows.module.css";
import { TrackingEmptyState } from "./TrackingEmptyState";
import { TrackingLookupForm } from "./TrackingLookupForm";
import { TrackingResult } from "./TrackingResult";

interface ApplicationTrackingShellProps {
  initialDemoRef?: string;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  dataMode?: "mock" | "external-api";
}

interface ExternalTrackingApiData {
  applicationNumber: string;
  programmeCode: string;
  courseCode: string;
  courseName: string;
  submittedAtIso: string;
  status: ApplicationStatusCode;
  decisionAtIso: string | null;
  rejectionReasonEn: string | null;
  rejectionReasonMr: string | null;
}

function mapExternalTrackingToRecord(
  data: ExternalTrackingApiData,
  locale: SupportedLocale
): ApplicationTrackingRecord {
  const fmt = (iso: string) =>
    new Date(iso).toLocaleString(locale === "mr" ? "mr-IN" : "en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const submittedLabel = fmt(data.submittedAtIso);
  const decisionLabel = data.decisionAtIso ? fmt(data.decisionAtIso) : undefined;

  const verificationState: ApplicationProgressMilestone["state"] =
    data.status === "SUBMITTED"
      ? "pending"
      : data.status === "UNDER_REVIEW"
        ? "current"
        : "completed";

  const decisionState: ApplicationProgressMilestone["state"] =
    data.status === "ACCEPTED"
      ? "completed"
      : data.status === "REJECTED"
        ? "rejected"
        : "pending";

  const history: ApplicationProgressMilestone[] = [
    {
      stageKey: "received",
      titleMr: "अर्ज प्राप्त",
      titleEn: "Application Received",
      state: "completed",
      dateLabelMr: submittedLabel,
      dateLabelEn: submittedLabel,
    },
    {
      stageKey: "verification",
      titleMr: "अर्जाची पडताळणी",
      titleEn: "Application Verification",
      state: verificationState,
    },
    {
      stageKey: "decision",
      titleMr: "अंतिम निर्णय",
      titleEn: "Final Decision",
      state: decisionState,
      dateLabelMr: decisionLabel,
      dateLabelEn: decisionLabel,
      noteMr: data.rejectionReasonMr ?? undefined,
      noteEn: data.rejectionReasonEn ?? undefined,
    },
  ];

  return {
    isSynthetic: false,
    applicationNumber: data.applicationNumber,
    syntheticApplicantName: "",
    programmeCode: data.programmeCode,
    courseSlug: "tally-basic",
    courseCode: data.courseCode,
    courseName: data.courseName,
    durationMr: "",
    durationEn: "",
    appliedDateMr: submittedLabel,
    appliedDateEn: submittedLabel,
    appliedDateIso: data.submittedAtIso,
    status: data.status,
    decisionDateMr: decisionLabel,
    decisionDateEn: decisionLabel,
    rejectionReasonMr: data.rejectionReasonMr ?? undefined,
    rejectionReasonEn: data.rejectionReasonEn ?? undefined,
    history,
  };
}

export function ApplicationTrackingShell({
  initialDemoRef = "",
  locale,
  dict,
  dataMode = "mock",
}: ApplicationTrackingShellProps) {
  const [query, setQuery] = useState(initialDemoRef);
  const [submittedQuery, setSubmittedQuery] = useState(
    dataMode === "mock" ? initialDemoRef : ""
  );

  // External API OTP challenge state
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [syntheticOtp, setSyntheticOtp] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<{
    message: string;
    correlationId?: string;
  } | null>(null);
  const [liveRecord, setLiveRecord] = useState<ApplicationTrackingRecord | null>(
    null
  );

  const matchedRecord = useMemo(
    () =>
      dataMode === "mock" && submittedQuery.trim().length > 0
        ? findSyntheticTrackingRecord(submittedQuery)
        : undefined,
    [dataMode, submittedQuery]
  );

  async function handleRequestChallenge() {
    const trimmed = query.trim().toUpperCase();
    if (!trimmed || isLoading) {
      return;
    }
    setIsLoading(true);
    setApiError(null);
    setLiveRecord(null);
    setChallengeId(null);
    setSyntheticOtp(null);
    setOtpCode("");

    try {
      const res = await fetch("/api/bff/applications/track/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationNumber: trimmed }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: { challengeId: string; syntheticTestOtp?: string };
        error?: {
          messageEn?: string;
          messageMr?: string;
          correlationId?: string;
        };
      };
      if (!res.ok || !json.ok || !json.data?.challengeId) {
        setApiError({
          message:
            locale === "mr"
              ? (json.error?.messageMr ?? dict.portalApi.serviceUnavailableBody)
              : (json.error?.messageEn ?? dict.portalApi.serviceUnavailableBody),
          correlationId: json.error?.correlationId,
        });
        setIsLoading(false);
        return;
      }
      setChallengeId(json.data.challengeId);
      setSyntheticOtp(json.data.syntheticTestOtp ?? null);
      setSubmittedQuery(trimmed);
      setIsLoading(false);
    } catch {
      setApiError({ message: dict.portalApi.serviceUnavailableBody });
      setIsLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!challengeId || !otpCode.trim() || isLoading) {
      return;
    }
    setIsLoading(true);
    setApiError(null);
    try {
      const res = await fetch("/api/bff/applications/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationNumber: query.trim().toUpperCase(),
          challengeId,
          otpCode: otpCode.trim(),
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: ExternalTrackingApiData;
        error?: {
          messageEn?: string;
          messageMr?: string;
          correlationId?: string;
        };
      };
      if (!res.ok || !json.ok || !json.data) {
        setApiError({
          message:
            locale === "mr"
              ? (json.error?.messageMr ?? dict.portalApi.serviceUnavailableBody)
              : (json.error?.messageEn ?? dict.portalApi.serviceUnavailableBody),
          correlationId: json.error?.correlationId,
        });
        setIsLoading(false);
        return;
      }
      setLiveRecord(mapExternalTrackingToRecord(json.data, locale));
      setIsLoading(false);
    } catch {
      setApiError({ message: dict.portalApi.serviceUnavailableBody });
      setIsLoading(false);
    }
  }

  function handleLookup() {
    if (dataMode === "external-api") {
      void handleRequestChallenge();
      return;
    }
    setSubmittedQuery(query.trim());
  }

  function handleSelectFixture(appNumber: string) {
    setQuery(appNumber);
    setSubmittedQuery(appNumber);
  }

  function handleClear() {
    setQuery("");
    setSubmittedQuery("");
    setChallengeId(null);
    setSyntheticOtp(null);
    setOtpCode("");
    setApiError(null);
    setLiveRecord(null);
  }

  return (
    <div className={styles.stack}>
      <PageHeading
        eyebrow={dict.organization.department}
        title={dict.applicationTracking.pageTitle}
        subtitle={dict.applicationTracking.pageSubtitle}
        actions={
          dataMode === "mock" ? (
            <StatusBadge variant="pending">
              {dict.applicationForm.devNoticeBadge}
            </StatusBadge>
          ) : undefined
        }
      />

      {dataMode === "mock" ? (
        <div className={styles.demoBanner} role="region">
          <div className={styles.referenceRow}>
            <strong>{dict.applicationTracking.devNoticeTitle}</strong>
            <StatusBadge variant="pending">
              {dict.homepage.registrationStatusBadge}
            </StatusBadge>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: "0.875rem",
              color: "var(--smkc-text-secondary)",
            }}
          >
            {dict.applicationTracking.devNoticeBody}
          </p>
        </div>
      ) : null}

      <TrackingLookupForm
        query={query}
        activeQuery={submittedQuery}
        fixtures={dataMode === "mock" ? SYNTHETIC_TRACKING_RECORDS : []}
        locale={locale}
        dict={dict}
        onChangeQuery={setQuery}
        onSubmitLookup={handleLookup}
        onSelectFixture={handleSelectFixture}
        onClear={handleClear}
      />

      {apiError ? (
        <Alert variant="error" title={dict.portalApi.serviceUnavailableTitle}>
          <p style={{ margin: 0 }}>{apiError.message}</p>
          {apiError.correlationId ? (
            <p
              style={{
                margin: "0.375rem 0 0",
                fontSize: "0.8125rem",
                fontFamily: "var(--smkc-font-mono, monospace)",
              }}
            >
              {dict.portalApi.correlationIdLabel} {apiError.correlationId}
            </p>
          ) : null}
        </Alert>
      ) : null}

      {dataMode === "external-api" && challengeId && !liveRecord ? (
        <Card elevated>
          <form onSubmit={handleVerifyOtp} className={styles.stack}>
            {syntheticOtp ? (
              <Alert variant="info">
                <strong>{dict.portalApi.syntheticOtpBannerLabel}</strong>{" "}
                <code>{syntheticOtp}</code>
              </Alert>
            ) : null}

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "flex-end" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "0.375rem", flex: "1 1 220px" }}>
                <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                  {dict.portalApi.otpCodeLabel}
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder={dict.portalApi.otpCodePlaceholder}
                  required
                  style={{
                    padding: "0.625rem 0.75rem",
                    border: "1px solid var(--smkc-border)",
                    borderRadius: "var(--smkc-radius-sm)",
                    fontSize: "1rem",
                  }}
                />
              </label>

              <Button type="submit" variant="primary" disabled={isLoading}>
                {isLoading
                  ? dict.portalApi.verifyingTrackButton
                  : dict.portalApi.verifyAndTrackButton}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {dataMode === "external-api" ? (
        liveRecord ? (
          <TrackingResult record={liveRecord} locale={locale} dict={dict} />
        ) : null
      ) : submittedQuery.trim().length > 0 ? (
        matchedRecord ? (
          <TrackingResult record={matchedRecord} locale={locale} dict={dict} />
        ) : (
          <TrackingEmptyState
            searchedQuery={submittedQuery}
            dict={dict}
            onClear={handleClear}
          />
        )
      ) : null}

      <div className={styles.actionRow}>
        <Link
          href={`/?lang=${locale}`}
          className={`${ui.btn} ${ui.btnOutline}`}
        >
          {dict.navigationAids.backToHome}
        </Link>
      </div>
    </div>
  );
}
