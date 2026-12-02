"use client";

import { Button } from "@/components/common/Button";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { TextInput } from "@/components/common/FormControls";
import type { ApplicationTrackingRecord } from "@/types/application-status";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationFlows.module.css";
import { ApplicationStatusBadge } from "./ApplicationStatusBadge";

interface TrackingLookupFormProps {
  query: string;
  activeQuery: string;
  fixtures: readonly ApplicationTrackingRecord[];
  locale: SupportedLocale;
  dict: TranslationDictionary;
  onChangeQuery: (nextValue: string) => void;
  onSubmitLookup: () => void;
  onSelectFixture: (applicationNumber: string) => void;
  onClear: () => void;
}

export function TrackingLookupForm({
  query,
  activeQuery,
  fixtures,
  locale,
  dict,
  onChangeQuery,
  onSubmitLookup,
  onSelectFixture,
  onClear,
}: TrackingLookupFormProps) {
  return (
    <Card elevated>
      <CardHeader
        title={dict.applicationTracking.lookupCardTitle}
        badge={
          <StatusBadge variant="pending">
            {dict.applicationForm.devNoticeBadge}
          </StatusBadge>
        }
      />

      <Alert variant="info">
        {dict.applicationTracking.verificationPendingNotice}
      </Alert>

      <form
        style={{ marginTop: "1rem" }}
        onSubmit={(event) => {
          event.preventDefault();
          onSubmitLookup();
        }}
      >
        <div className={styles.lookupRow}>
          <div>
            <label
              htmlFor="tracking-reference-input"
              style={{
                display: "block",
                fontSize: "0.75rem",
                fontWeight: 700,
                textTransform: "uppercase",
                marginBottom: "0.375rem",
                color: "var(--smkc-text-primary)",
              }}
            >
              {dict.applicationTracking.inputLabel}
            </label>
            <TextInput
              id="tracking-reference-input"
              name="applicationReference"
              value={query}
              placeholder={dict.applicationTracking.inputPlaceholder}
              autoComplete="off"
              onChange={(event) => onChangeQuery(event.target.value)}
            />
          </div>

          <Button type="submit" variant="primary">
            {dict.applicationTracking.searchButton}
          </Button>

          <Button
            variant="outline"
            disabled={!query && !activeQuery}
            onClick={onClear}
          >
            {dict.applicationTracking.clearButton}
          </Button>
        </div>
      </form>

      <div style={{ marginTop: "1.5rem" }}>
        <p
          style={{
            margin: "0 0 0.25rem 0",
            fontSize: "0.875rem",
            fontWeight: 700,
            color: "var(--smkc-text-primary)",
          }}
        >
          {dict.applicationTracking.sampleFixturesHeading}
        </p>
        <p
          style={{
            margin: 0,
            fontSize: "0.75rem",
            color: "var(--smkc-text-secondary)",
          }}
        >
          {dict.applicationTracking.sampleFixturesSubnote}
        </p>

        <div className={styles.sampleFixturesGrid}>
          {fixtures.map((fixture) => {
            const isSelected = activeQuery === fixture.applicationNumber;
            return (
              <button
                key={fixture.applicationNumber}
                type="button"
                className={
                  isSelected
                    ? `${styles.fixtureButton} ${styles.fixtureButtonActive}`
                    : styles.fixtureButton
                }
                aria-pressed={isSelected}
                onClick={() => onSelectFixture(fixture.applicationNumber)}
              >
                <span className={styles.fixtureRef}>
                  {fixture.applicationNumber}
                </span>
                <span className={styles.fixtureCourse} lang="en">
                  {fixture.courseName}
                </span>
                <ApplicationStatusBadge
                  status={fixture.status}
                  locale={locale}
                />
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
