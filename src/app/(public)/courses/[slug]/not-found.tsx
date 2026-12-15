import Link from "next/link";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import styles from "@/components/public/HomePage.module.css";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

interface CourseNotFoundPageProps {
  searchParams?: Promise<{ lang?: string | string[] }>;
}

export default async function CourseNotFoundPage({
  searchParams,
}: CourseNotFoundPageProps = {}) {
  const resolved = searchParams ? await searchParams : {};
  const { locale, dict } = await getServerLocaleContext(resolved.lang);

  return (
    <div className={`${ui.container} ${styles.stack}`}>
      <PageHeading
        eyebrow={dict.organization.initialProgramme}
        title={dict.courseDetail.notFoundTitle}
      />

      <Card elevated>
        <CardHeader
          title={dict.courseDetail.notFoundTitle}
          badge={<StatusBadge variant="closed">404</StatusBadge>}
        />
        <Alert variant="error">{dict.courseDetail.notFoundBody}</Alert>

        <div className={styles.actionRow}>
          <Link
            href={`/apply?lang=${locale}`}
            className={`${ui.btn} ${ui.btnPrimary}`}
          >
            {dict.courseDetail.backToAllCourses}
          </Link>
          <Link
            href={`/?lang=${locale}`}
            className={`${ui.btn} ${ui.btnOutline}`}
          >
            {dict.courseDetail.backToHomepage}
          </Link>
        </div>
      </Card>
    </div>
  );
}
