import type { ReactNode } from "react";
import { SmkcLogo } from "@/components/common/SmkcLogo";
import styles from "./AdminShellLayout.module.css";

export interface AdminNavBoundaryItem {
  id: string;
  label: string;
  active?: boolean;
}

interface AdminShellLayoutProps {
  organizationName: string;
  adminPortalTitle: string;
  logoAlt: string;
  userInfoSlot?: ReactNode;
  sidebarItems: readonly AdminNavBoundaryItem[];
  children: ReactNode;
}

/**
 * Reusable architectural shell for the future Admin Portal (Phase 1.3 / Phase 3).
 * Defines header, sidebar navigation, user information, and dashboard content regions
 * without implementing mock dashboards or authentication in Phase 1.1.
 */
export function AdminShellLayout({
  organizationName,
  adminPortalTitle,
  logoAlt,
  userInfoSlot,
  sidebarItems,
  children,
}: AdminShellLayoutProps) {
  return (
    <div className={styles.adminShell}>
      <header className={styles.adminHeader}>
        <div className={styles.adminHeaderInner}>
          <div className={styles.brandCluster}>
            <SmkcLogo variant="admin-sidebar" alt={logoAlt} />
            <div>
              <p className={styles.headerOrg}>{organizationName}</p>
              <p className={styles.headerTitle}>{adminPortalTitle}</p>
            </div>
          </div>
          {userInfoSlot ? (
            <div className={styles.userSection}>{userInfoSlot}</div>
          ) : null}
        </div>
      </header>

      <div className={styles.adminBody}>
        <aside className={styles.sidebar} aria-label={adminPortalTitle}>
          <ul className={styles.sidebarList}>
            {sidebarItems.map((item) => (
              <li key={item.id}>
                <span
                  className={
                    item.active
                      ? `${styles.sidebarItem} ${styles.sidebarItemActive}`
                      : styles.sidebarItem
                  }
                >
                  {item.label}
                </span>
              </li>
            ))}
          </ul>
        </aside>

        <main className={styles.dashboardContent}>{children}</main>
      </div>
    </div>
  );
}
