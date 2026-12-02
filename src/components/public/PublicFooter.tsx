import ui from "@/components/common/ui.module.css";
import type { TranslationDictionary } from "@/types/i18n";
import styles from "./PublicShell.module.css";

interface PublicFooterProps {
  dict: TranslationDictionary;
}

export function PublicFooter({ dict }: PublicFooterProps) {
  return (
    <footer className={styles.footer}>
      <div className={ui.container}>
        <div className={styles.footerGrid}>
          <div>
            <h2 className={styles.footerHeading}>
              {dict.footer.corporationName}
            </h2>
            <p className={styles.footerText}>{dict.footer.portalIdentity}</p>
            <p className={styles.footerText}>{dict.organization.department}</p>
          </div>

          <div>
            <h2 className={styles.footerHeading}>{dict.footer.contactTitle}</h2>
            <p className={styles.footerText}>
              {dict.footer.contactPlaceholder}
            </p>
          </div>

          <div>
            <h2 className={styles.footerHeading}>{dict.footer.linksTitle}</h2>
            <ul className={styles.footerList}>
              <li>{dict.footer.privacyPlaceholder}</li>
              <li>{dict.footer.termsPlaceholder}</li>
              <li>{dict.footer.accessibilityPlaceholder}</li>
            </ul>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <span>{dict.footer.copyright}</span>
          <span>{dict.footer.phaseNote}</span>
        </div>
      </div>
    </footer>
  );
}
