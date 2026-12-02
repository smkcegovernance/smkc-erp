import { GoToTop } from "@/components/common/GoToTop";
import { AdminKeyboardShortcut } from "@/components/public/AdminKeyboardShortcut";
import { PublicFooter } from "@/components/public/PublicFooter";
import { PublicHeader } from "@/components/public/PublicHeader";
import styles from "@/components/public/PublicShell.module.css";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, dict } = await getServerLocaleContext();

  return (
    <div className={styles.shell} lang={locale}>
      <a href="#main-content" className="skipLink">
        {dict.accessibility.skipToContent}
      </a>
      <PublicHeader locale={locale} dict={dict} />
      <main id="main-content" className={styles.main}>
        {children}
      </main>
      <PublicFooter dict={dict} />
      <GoToTop
        label={dict.navigationAids.goToTopLabel}
        ariaLabel={dict.navigationAids.goToTopAria}
        tooltip={dict.navigationAids.goToTopTooltip}
      />
      <AdminKeyboardShortcut locale={locale} />
    </div>
  );
}
