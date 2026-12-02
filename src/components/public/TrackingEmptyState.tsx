"use client";

import { Button } from "@/components/common/Button";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import type { TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationFlows.module.css";

interface TrackingEmptyStateProps {
  searchedQuery: string;
  dict: TranslationDictionary;
  onClear: () => void;
}

export function TrackingEmptyState({
  searchedQuery,
  dict,
  onClear,
}: TrackingEmptyStateProps) {
  return (
    <Card>
      <CardHeader
        title={dict.applicationTracking.notFoundTitle}
        badge={<StatusBadge variant="closed">404</StatusBadge>}
      />

      <div className={styles.stack}>
        <Alert variant="warning">
          {dict.applicationTracking.notFoundPrefix} <code>{searchedQuery}</code>{" "}
          — {dict.applicationTracking.notFoundSuffix}
        </Alert>

        <div>
          <Button variant="outline" onClick={onClear}>
            {dict.applicationTracking.clearButton}
          </Button>
        </div>
      </div>
    </Card>
  );
}
