import type { ReactNode } from "react";
import styles from "./ui.module.css";

interface PageHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function PageHeading({
  eyebrow,
  title,
  subtitle,
  actions,
}: PageHeadingProps) {
  return (
    <div className={styles.pageHeading}>
      <div>
        {eyebrow ? <p className={styles.pageEyebrow}>{eyebrow}</p> : null}
        <h1 className={styles.pageTitle}>{title}</h1>
        {subtitle ? <p className={styles.pageSubtitle}>{subtitle}</p> : null}
      </div>
      {actions ? <div className={styles.pageActions}>{actions}</div> : null}
    </div>
  );
}
