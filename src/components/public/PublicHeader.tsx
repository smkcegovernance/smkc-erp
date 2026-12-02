import Link from "next/link";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import { SmkcLogo } from "@/components/common/SmkcLogo";
import ui from "@/components/common/ui.module.css";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { PublicNav } from "./PublicNav";
import styles from "./PublicShell.module.css";

interface PublicHeaderProps {
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function PublicHeader({ locale, dict }: PublicHeaderProps) {
  return (
    <>
      <header className={styles.header}>
        <span className={styles.circleDecorOne} aria-hidden="true" />
        <span className={styles.circleDecorTwo} aria-hidden="true" />
        <div className={ui.container}>
          <div className={styles.headerTop}>
            <Link href={`/?lang=${locale}`} className={styles.brandLink}>
              <SmkcLogo
                variant="header"
                alt={dict.accessibility.logoAlt}
                priority
              />
              <div className={styles.brandText}>
                <p className={styles.orgName}>{dict.organization.name}</p>
                <p className={styles.portalTitle}>
                  {dict.organization.portalTitle}
                </p>
                <p className={styles.portalSubtitle}>
                  {dict.organization.portalSubtitle}
                </p>
              </div>
            </Link>

            <div className={styles.headerControls}>
              <LanguageSwitcher
                currentLocale={locale}
                ariaLabel={dict.languageSwitch.ariaLabel}
                englishLabel={dict.languageSwitch.english}
                marathiLabel={dict.languageSwitch.marathi}
                variant="header"
              />
            </div>
          </div>
        </div>
        <div className={styles.goldStrip} aria-hidden="true" />
      </header>

      <PublicNav
        currentLocale={locale}
        navAriaLabel={dict.accessibility.primaryNavLabel}
        openMenuLabel={dict.accessibility.openMenu}
        closeMenuLabel={dict.accessibility.closeMenu}
        upcomingBadgeLabel={dict.navigation.upcomingBadge}
        labels={{
          home: dict.navigation.home,
          applyOnline: dict.navigation.applyOnline,
          trackApplication: dict.navigation.trackApplication,
          contactUs: dict.navigation.contactUs,
        }}
      />
    </>
  );
}
