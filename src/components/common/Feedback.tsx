import type { ReactNode } from "react";
import styles from "./ui.module.css";

export type StatusVariant = "open" | "closed" | "pending" | "info";

const STATUS_CLASS: Record<StatusVariant, string | undefined> = {
  open: styles.statusOpen,
  closed: styles.statusClosed,
  pending: styles.statusPending,
  info: styles.statusInfo,
};

interface StatusBadgeProps {
  variant?: StatusVariant;
  children: ReactNode;
}

export function StatusBadge({ variant = "info", children }: StatusBadgeProps) {
  return (
    <span className={`${styles.statusBadge ?? ""} ${STATUS_CLASS[variant] ?? ""}`.trim()}>
      {children}
    </span>
  );
}

export type AlertVariant = "info" | "success" | "warning" | "error";

const ALERT_CLASS: Record<AlertVariant, string | undefined> = {
  info: styles.alertInfo,
  success: styles.alertSuccess,
  warning: styles.alertWarning,
  error: styles.alertError,
};

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
}

export function Alert({ variant = "info", title, children }: AlertProps) {
  return (
    <div
      className={`${styles.alert ?? ""} ${ALERT_CLASS[variant] ?? ""}`.trim()}
      role="status"
    >
      {title ? <p className={styles.alertTitle}>{title}</p> : null}
      <div className={styles.alertBody}>{children}</div>
    </div>
  );
}

interface SpinnerProps {
  label: string;
}

export function Spinner({ label }: SpinnerProps) {
  return (
    <div className={styles.loadingContainer} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
