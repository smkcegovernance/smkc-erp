"use client";

import { Button } from "@/components/common/Button";
import styles from "./CourseCatalogue.module.css";

interface CourseEmptyStateProps {
  title: string;
  body: string;
  resetLabel: string;
  onReset: () => void;
}

export function CourseEmptyState({
  title,
  body,
  resetLabel,
  onReset,
}: CourseEmptyStateProps) {
  return (
    <div className={styles.emptyCard} role="status">
      <h3 className={styles.emptyTitle}>{title}</h3>
      <p className={styles.emptyBody}>{body}</p>
      <Button variant="primary" onClick={onReset}>
        {resetLabel}
      </Button>
    </div>
  );
}
