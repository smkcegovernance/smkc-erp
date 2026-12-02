import Link from "next/link";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./CourseDetail.module.css";

interface CourseBreadcrumbProps {
  locale: SupportedLocale;
  dict: TranslationDictionary;
  courseName: string;
}

export function CourseBreadcrumb({
  locale,
  dict,
  courseName,
}: CourseBreadcrumbProps) {
  return (
    <nav
      className={styles.breadcrumbNav}
      aria-label={dict.courseDetail.breadcrumbAriaLabel}
    >
      <ol className={styles.breadcrumbList}>
        <li className={styles.breadcrumbItem}>
          <Link href={`/?lang=${locale}`} className={styles.breadcrumbLink}>
            {dict.navigation.home}
          </Link>
          <span className={styles.breadcrumbSeparator} aria-hidden="true">
            /
          </span>
        </li>
        <li className={styles.breadcrumbItem}>
          <Link href={`/apply?lang=${locale}`} className={styles.breadcrumbLink}>
            {dict.navigation.applyOnline}
          </Link>
          <span className={styles.breadcrumbSeparator} aria-hidden="true">
            /
          </span>
        </li>
        <li className={styles.breadcrumbItem}>
          <span
            className={styles.breadcrumbCurrent}
            aria-current="page"
            lang="en"
          >
            {courseName}
          </span>
        </li>
      </ol>
    </nav>
  );
}
