"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { resolveSafeBackDestination } from "@/lib/navigation/safe-back-navigation";
import type { SupportedLocale } from "@/types/i18n";
import navStyles from "./NavigationAid.module.css";
import ui from "./ui.module.css";

interface BackNavigationProps {
  href: string;
  fallbackHref?: string;
  currentPath?: string;
  label: string;
  locale: SupportedLocale;
  variant?: "outline" | "secondary";
  onBeforeNavigate?: () => boolean;
  className?: string;
}

export function BackNavigation({
  href,
  fallbackHref = "/",
  currentPath,
  label,
  locale,
  variant = "outline",
  onBeforeNavigate,
  className = "",
}: BackNavigationProps) {
  const router = useRouter();
  const safeDestination = resolveSafeBackDestination(
    href,
    fallbackHref,
    locale,
    currentPath
  );

  const variantClass = variant === "secondary" ? ui.btnSecondary : ui.btnOutline;
  const classes = [navStyles.backNavWrap, ui.btn, variantClass, className]
    .filter(Boolean)
    .join(" ");

  const arrowIcon = (
    <svg
      className={navStyles.navIcon}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M15 10H5M5 10L10 5M5 10L10 15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (onBeforeNavigate) {
    return (
      <button
        type="button"
        className={classes}
        onClick={() => {
          if (onBeforeNavigate()) {
            router.push(safeDestination);
          }
        }}
      >
        {arrowIcon}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <Link href={safeDestination} className={classes}>
      {arrowIcon}
      <span>{label}</span>
    </Link>
  );
}
