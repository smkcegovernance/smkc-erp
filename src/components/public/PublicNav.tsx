"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  PUBLIC_NAVIGATION_ITEMS,
  type PublicNavItemConfig,
} from "@/config/navigation.config";
import type { SupportedLocale } from "@/types/i18n";
import ui from "@/components/common/ui.module.css";
import styles from "./PublicShell.module.css";

interface PublicNavProps {
  currentLocale: SupportedLocale;
  navAriaLabel: string;
  openMenuLabel: string;
  closeMenuLabel: string;
  upcomingBadgeLabel: string;
  labels: Record<PublicNavItemConfig["translationKey"], string>;
}

export function PublicNav({
  currentLocale,
  navAriaLabel,
  openMenuLabel,
  closeMenuLabel,
  upcomingBadgeLabel,
  labels,
}: PublicNavProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className={styles.navBar} aria-label={navAriaLabel}>
      <div className={`${ui.container} ${styles.navBarInner}`}>
        <div className={styles.mobileToggleBar}>
          <span className={styles.mobileNavHeading}>{navAriaLabel}</span>
          <button
            type="button"
            className={styles.menuToggleButton}
            aria-expanded={menuOpen}
            aria-controls="smkc-primary-nav-list"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span aria-hidden="true">{menuOpen ? "✕" : "☰"}</span>
            <span>{menuOpen ? closeMenuLabel : openMenuLabel}</span>
          </button>
        </div>

        <ul
          id="smkc-primary-nav-list"
          className={
            menuOpen ? `${styles.navList} ${styles.navListOpen}` : styles.navList
          }
        >
          {PUBLIC_NAVIGATION_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : item.href === "/apply"
                  ? pathname === "/apply" ||
                    pathname.startsWith("/apply/") ||
                    pathname.startsWith("/courses/") ||
                    pathname.startsWith("/application/")
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const isUpcomingPlaceholder = item.href === "/contact";
            const hrefWithLocale = `${item.href}?lang=${currentLocale}`;

            return (
              <li key={item.id}>
                <Link
                  href={hrefWithLocale}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={
                    isActive
                      ? `${styles.navLink} ${styles.navLinkActive}`
                      : styles.navLink
                  }
                >
                  <span>{labels[item.translationKey]}</span>
                  {isUpcomingPlaceholder ? (
                    <span className={styles.navBadge}>{upcomingBadgeLabel}</span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
