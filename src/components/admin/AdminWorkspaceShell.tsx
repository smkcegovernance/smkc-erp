"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { GoToTop } from "@/components/common/GoToTop";
import { StatusBadge } from "@/components/common/Feedback";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { SmkcLogo } from "@/components/common/SmkcLogo";
import type { AdminNavSectionKey } from "@/types/admin";
import type { CourseDetailViewModel } from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import type { ProgrammeDefinition } from "@/types/programme";
import type { AdminScrutinyRecord } from "@/types/scrutiny";
import type { PublicAdminUserProfile } from "@/types/security";
import { AdminMockStateProvider } from "./AdminMockStateProvider";
import styles from "./AdminPortal.module.css";
import { AdminPreviewNotice } from "./AdminPreviewNotice";

interface AdminWorkspaceShellProps {
  locale: SupportedLocale;
  dict: TranslationDictionary;
  initialScrutinyRecords: readonly AdminScrutinyRecord[];
  programmes: readonly ProgrammeDefinition[];
  courses: readonly CourseDetailViewModel[];
  defaultProgrammeCode: string;
  authenticatedProfile?: PublicAdminUserProfile | null;
  csrfToken?: string | null;
  dataMode?: "mock" | "external-api";
  children: ReactNode;
}

interface SidebarNavItem {
  key: AdminNavSectionKey;
  href: string;
  label: string;
  icon: string;
  isPlaceholder?: boolean;
}

export function AdminWorkspaceShell({
  locale,
  dict,
  initialScrutinyRecords,
  programmes,
  courses,
  defaultProgrammeCode,
  authenticatedProfile = null,
  csrfToken = null,
  dataMode = "mock",
  children,
}: AdminWorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const logoutUrl =
        dataMode === "external-api"
          ? "/api/bff/auth/logout"
          : "/api/auth/logout";
      await fetch(logoutUrl, {
        method: "POST",
        headers: {
          ...(csrfToken ? { "x-smkc-csrf-token": csrfToken } : {}),
        },
      });
      router.push(`/admin/login?lang=${locale}`);
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const activeStatusParam = searchParams.get("status");

  const navItems: readonly SidebarNavItem[] = [
    {
      key: "dashboard",
      href: "/admin/dashboard",
      label: dict.adminPortal.nav.dashboard,
      icon: "▦",
    },
    {
      key: "programmes",
      href: "/admin/programmes",
      label: dict.adminPortal.nav.programmes,
      icon: "◫",
    },
    {
      key: "courses",
      href: "/admin/courses",
      label: dict.adminPortal.nav.courses,
      icon: "▤",
    },
    {
      key: "applications",
      href: "/admin/applications",
      label: dict.adminPortal.nav.applications,
      icon: "☰",
    },
    {
      key: "reports",
      href: "/admin/reports",
      label: dict.adminPortal.nav.reports,
      icon: "▥",
      isPlaceholder: dataMode !== "external-api",
    },
    {
      key: "users",
      href: "/admin/users",
      label: dict.adminPortal.nav.users,
      icon: "◉",
      isPlaceholder: true,
    },
    {
      key: "settings",
      href: "/admin/settings",
      label: dict.adminPortal.nav.settings,
      icon: "⚙",
      isPlaceholder: true,
    },
  ];

  const appSubLinks = [
    {
      label: dict.adminPortal.nav.appsAll,
      href: `/admin/applications?lang=${locale}`,
      active: pathname === "/admin/applications" && !activeStatusParam,
    },
    {
      label: dict.adminPortal.nav.appsSubmitted,
      href: `/admin/applications?status=SUBMITTED&lang=${locale}`,
      active:
        pathname === "/admin/applications" && activeStatusParam === "SUBMITTED",
    },
    {
      label: dict.adminPortal.nav.appsUnderReview,
      href: `/admin/applications?status=UNDER_REVIEW&lang=${locale}`,
      active:
        pathname === "/admin/applications" &&
        activeStatusParam === "UNDER_REVIEW",
    },
    {
      label: dict.adminPortal.nav.appsAccepted,
      href: `/admin/applications?status=ACCEPTED&lang=${locale}`,
      active:
        pathname === "/admin/applications" && activeStatusParam === "ACCEPTED",
    },
    {
      label: dict.adminPortal.nav.appsRejected,
      href: `/admin/applications?status=REJECTED&lang=${locale}`,
      active:
        pathname === "/admin/applications" && activeStatusParam === "REJECTED",
    },
  ];

  const activeNavItem = navItems.find((item) =>
    pathname.startsWith(item.href)
  );

  const workspace = (
      <div className={styles.workspaceShell} lang={locale}>
      <header className={styles.adminHeader}>
        <div className={styles.adminHeaderInner}>
          <div className={styles.headerLeft}>
            <button
              type="button"
              className={`${styles.sidebarToggleBtn} ${styles.mobileToggleBtn}`}
              aria-label={dict.adminPortal.toggleSidebarLabel}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <span aria-hidden="true">☰</span>
              <span>{dict.adminPortal.menuButton}</span>
            </button>

            <button
              type="button"
              className={`${styles.sidebarToggleBtn} ${styles.desktopToggleBtn}`}
              aria-label={dict.adminPortal.toggleSidebarLabel}
              aria-expanded={!sidebarCollapsed}
              onClick={() => setSidebarCollapsed((prev) => !prev)}
            >
              <span aria-hidden="true">☰</span>
              <span>{dict.adminPortal.menuButton}</span>
            </button>

            <SmkcLogo
              variant="admin-sidebar"
              alt={dict.accessibility.logoAlt}
              priority
            />

            <div className={styles.brandText}>
              <p className={styles.headerOrg}>
                {dict.organization.name} — {dict.organization.portalTitle}
              </p>
              <p className={styles.headerTitle}>
                {dict.adminPortal.portalTitle}
              </p>
            </div>
          </div>

          <div className={styles.headerRight}>
            <span className={styles.previewPill}>
              {authenticatedProfile
                ? authenticatedProfile.isSyntheticTestAccount
                  ? locale === "mr"
                    ? "प्रायोगिक सत्र (अधिकृत चाचणी)"
                    : "Synthetic Auth Session"
                  : locale === "mr"
                    ? "अधिकृत सत्र"
                    : "Authenticated Session"
                : dict.adminPortal.previewModeBadge}
            </span>

            <span
              className={styles.userChip}
              title={
                authenticatedProfile
                  ? `${authenticatedProfile.departmentNameEn} | ${authenticatedProfile.roles.join(", ")}`
                  : dict.adminPortal.syntheticUserHint
              }
            >
              <span aria-hidden="true">◎</span>
              <span>
                {authenticatedProfile
                  ? locale === "mr"
                    ? authenticatedProfile.displayNameMr
                    : authenticatedProfile.displayNameEn
                  : dict.adminPortal.syntheticUserDisplay}
              </span>
            </span>

            <LanguageSwitcher
              currentLocale={locale}
              ariaLabel={dict.languageSwitch.ariaLabel}
              englishLabel={dict.languageSwitch.english}
              marathiLabel={dict.languageSwitch.marathi}
              variant="header"
            />

            <a
              href={`/?lang=${locale}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={dict.adminPortal.citizenPortalAriaLabel}
              className={styles.exitLink}
            >
              {dict.adminPortal.citizenPortalButton}
            </a>

            {authenticatedProfile ? (
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className={styles.exitLink}
              >
                {locale === "mr" ? "लॉग-आउट" : "Logout"}
              </button>
            ) : (
              <Link
                href={`/admin/login?lang=${locale}`}
                className={styles.exitLink}
              >
                {dict.adminPortal.exitPreviewButton}
              </Link>
            )}
          </div>
        </div>
      </header>

      <div
        className={`${styles.workspaceBody} ${
          sidebarCollapsed
            ? styles.workspaceBodyCollapsed
            : styles.workspaceBodyExpanded
        }`}
      >
        <aside
          className={`${styles.sidebar} ${
            mobileMenuOpen ? styles.sidebarMobileOpen : ""
          }`}
          aria-label={dict.adminPortal.sidebarAriaLabel}
        >
          <ul className={styles.sidebarNavList}>
            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.href);

              return (
                <li key={item.key}>
                  <Link
                    href={`${item.href}?lang=${locale}`}
                    aria-current={isActive ? "page" : undefined}
                    aria-label={item.label}
                    title={item.label}
                    onClick={() => setMobileMenuOpen(false)}
                    className={
                      isActive
                        ? `${styles.sidebarLink} ${styles.sidebarLinkActive}`
                        : styles.sidebarLink
                    }
                  >
                    <span className={styles.sidebarClusterLeft}>
                      <span className={styles.sidebarIcon} aria-hidden="true">
                        {item.icon}
                      </span>
                      <span className={styles.sidebarLabel}>{item.label}</span>
                    </span>

                    {item.isPlaceholder ? (
                      <span className={styles.upcomingPill}>
                        {dict.navigation.upcomingBadge}
                      </span>
                    ) : null}
                  </Link>

                  {item.key === "applications" ? (
                    <ul
                      className={styles.sidebarSublist}
                      aria-label={dict.adminPortal.nav.applicationsSubAria}
                    >
                      {appSubLinks.map((sub) => (
                        <li key={sub.href}>
                          <Link
                            href={sub.href}
                            aria-current={sub.active ? "page" : undefined}
                            onClick={() => setMobileMenuOpen(false)}
                            className={
                              sub.active
                                ? `${styles.sidebarSublink} ${styles.sidebarSublinkActive}`
                                : styles.sidebarSublink
                            }
                          >
                            <span>{sub.label}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </aside>

        <main id="admin-main-content" className={styles.mainRegion}>
          <nav
            className={styles.breadcrumbStrip}
            aria-label={dict.adminPortal.breadcrumbAriaLabel}
          >
            <Link
              href={`/admin/dashboard?lang=${locale}`}
              className={styles.breadcrumbLink}
            >
              {dict.adminPortal.portalShortTitle}
            </Link>
            <span aria-hidden="true">/</span>
            <span style={{ fontWeight: 700, color: "var(--smkc-text-primary)" }}>
              {activeNavItem?.label ?? dict.adminPortal.nav.dashboard}
            </span>
          </nav>

          {dataMode === "external-api" ? (
            <div style={{ marginBottom: "0.75rem" }}>
              <StatusBadge variant="open">
                {dict.portalApi.authenticatedSessionBadge}
              </StatusBadge>
            </div>
          ) : (
            <AdminPreviewNotice dict={dict} />
          )}

          {children}
        </main>
      </div>

      <GoToTop
        label={dict.navigationAids.goToTopLabel}
        ariaLabel={dict.navigationAids.goToTopAria}
        tooltip={dict.navigationAids.goToTopTooltip}
      />
    </div>
  );

  return dataMode === "external-api" ? (
    workspace
  ) : (
    <AdminMockStateProvider
      initialScrutinyRecords={initialScrutinyRecords}
      programmes={programmes}
      courses={courses}
      defaultProgrammeCode={defaultProgrammeCode}
    >
      {workspace}
    </AdminMockStateProvider>
  );
}
