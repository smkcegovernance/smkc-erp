"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BackNavigation } from "@/components/common/BackNavigation";
import { PageHeading } from "@/components/common/PageHeading";
import { StatusBadge } from "@/components/common/Feedback";
import ui from "@/components/common/ui.module.css";
import {
  SYNTHETIC_TRACKING_RECORDS,
  findSyntheticTrackingRecord,
} from "@/mocks/application-fixtures";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationFlows.module.css";
import { TrackingEmptyState } from "./TrackingEmptyState";
import { TrackingLookupForm } from "./TrackingLookupForm";
import { TrackingResult } from "./TrackingResult";

interface ApplicationTrackingShellProps {
  initialDemoRef?: string;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function ApplicationTrackingShell({
  initialDemoRef = "",
  locale,
  dict,
}: ApplicationTrackingShellProps) {
  const [query, setQuery] = useState(initialDemoRef);
  const [submittedQuery, setSubmittedQuery] = useState(initialDemoRef);

  const matchedRecord = useMemo(
    () =>
      submittedQuery.trim().length > 0
        ? findSyntheticTrackingRecord(submittedQuery)
        : undefined,
    [submittedQuery]
  );

  function handleLookup() {
    setSubmittedQuery(query.trim());
  }

  function handleSelectFixture(appNumber: string) {
    setQuery(appNumber);
    setSubmittedQuery(appNumber);
  }

  function handleClear() {
    setQuery("");
    setSubmittedQuery("");
  }

  return (
    <div className={styles.stack}>
      <PageHeading
        eyebrow={dict.organization.department}
        title={dict.applicationTracking.pageTitle}
        subtitle={dict.applicationTracking.pageSubtitle}
        actions={
          <StatusBadge variant="pending">
            {dict.applicationForm.devNoticeBadge}
          </StatusBadge>
        }
      />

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

      <TrackingLookupForm
        query={query}
        activeQuery={submittedQuery}
        fixtures={SYNTHETIC_TRACKING_RECORDS}
        locale={locale}
        dict={dict}
        onChangeQuery={setQuery}
        onSubmitLookup={handleLookup}
        onSelectFixture={handleSelectFixture}
        onClear={handleClear}
      />

      {submittedQuery.trim().length > 0 ? (
        matchedRecord ? (
          <TrackingResult
            record={matchedRecord}
            locale={locale}
            dict={dict}
          />
        ) : (
          <TrackingEmptyState
            searchedQuery={submittedQuery}
            dict={dict}
            onClear={handleClear}
          />
        )
      ) : null}

      <div className={styles.actionRow}>
        {submittedQuery.trim().length > 0 ? (
          <BackNavigation
            href="/track-application"
            fallbackHref="/track-application"
            label={dict.navigationAids.backToSearch}
            locale={locale}
            variant="outline"
            onBeforeNavigate={() => {
              handleClear();
              return false;
            }}
          />
        ) : null}
        <Link
          href={`/?lang=${locale}`}
          className={`${ui.btn} ${ui.btnSecondary}`}
        >
          {dict.applicationAck.backToHomeButton}
        </Link>
      </div>
    </div>
  );
}
