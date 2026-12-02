"use client";

import { usePathname, useRouter } from "next/navigation";
import { LOCALE_COOKIE_NAME } from "@/translations";
import type { SupportedLocale } from "@/types/i18n";
import styles from "./LanguageSwitcher.module.css";

interface LanguageSwitcherProps {
  currentLocale: SupportedLocale;
  ariaLabel: string;
  englishLabel: string;
  marathiLabel: string;
  variant?: "header" | "erp";
}

export function LanguageSwitcher({
  currentLocale,
  ariaLabel,
  englishLabel,
  marathiLabel,
  variant = "header",
}: LanguageSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();

  function handleSwitch(nextLocale: SupportedLocale) {
    if (nextLocale === currentLocale) return;

    document.cookie = `${LOCALE_COOKIE_NAME}=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;

    const params = new URLSearchParams(window.location.search);
    params.set("lang", nextLocale);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
    router.refresh();
  }

  const containerClass =
    variant === "erp" ? styles.switcherErp : styles.switcherHeader;

  return (
    <div
      className={`${styles.switcher} ${containerClass}`}
      role="group"
      aria-label={ariaLabel}
    >
      <button
        type="button"
        onClick={() => handleSwitch("en")}
        aria-pressed={currentLocale === "en"}
        lang="en"
        className={
          currentLocale === "en"
            ? `${styles.button} ${styles.buttonActive}`
            : styles.button
        }
      >
        {englishLabel}
      </button>
      <button
        type="button"
        onClick={() => handleSwitch("mr")}
        aria-pressed={currentLocale === "mr"}
        lang="mr"
        className={
          currentLocale === "mr"
            ? `${styles.button} ${styles.buttonActive}`
            : styles.button
        }
      >
        {marathiLabel}
      </button>
    </div>
  );
}
