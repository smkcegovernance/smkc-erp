import type { ReactNode } from "react";
import { SmkcLogo } from "@/components/common/SmkcLogo";
import styles from "./AdminLoginShell.module.css";

interface AdminLoginShellProps {
  organizationName: string;
  portalTitle: string;
  logoAlt: string;
  languageSwitcherSlot?: ReactNode;
  children: ReactNode;
}

/**
 * Reusable administrative login visual shell modeled on the official SMKC ERP login card.
 * Authentication logic and credential controls are deferred to Phase 1.3 / Phase 3.
 * Note: ERP-specific 8-character password/ID constraints are intentionally NOT duplicated.
 */
export function AdminLoginShell({
  organizationName,
  portalTitle,
  logoAlt,
  languageSwitcherSlot,
  children,
}: AdminLoginShellProps) {
  return (
    <div className={styles.backdrop}>
      <div className={styles.loginCard}>
        <div className={styles.erpHeader}>
          <span className={styles.circleTopRight} aria-hidden="true" />
          <span className={styles.circleBottomRight} aria-hidden="true" />
          <SmkcLogo variant="admin-login" alt={logoAlt} />
          <p className={styles.orgTitle}>{organizationName}</p>
          <h1 className={styles.portalName}>{portalTitle}</h1>
        </div>

        {languageSwitcherSlot ? (
          <div className={styles.utilityStrip}>{languageSwitcherSlot}</div>
        ) : null}

        <hr className={styles.goldRule} />

        <div className={styles.formSlot}>{children}</div>
      </div>
    </div>
  );
}
