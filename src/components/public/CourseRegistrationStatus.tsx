import Link from "next/link";
import { Button } from "@/components/common/Button";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import ui from "@/components/common/ui.module.css";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./CourseDetail.module.css";

interface CourseRegistrationStatusProps {
  courseSlug: string;
  previewEnabled: boolean;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function CourseRegistrationStatus({
  courseSlug,
  previewEnabled,
  locale,
  dict,
}: CourseRegistrationStatusProps) {
  return (
    <Card elevated>
      <CardHeader
        title={dict.courseDetail.registrationSectionTitle}
        badge={
          <StatusBadge variant="pending">
            {dict.homepage.registrationStatusBadge}
          </StatusBadge>
        }
      />

      <Alert variant="info">{dict.courseDetail.registrationExplanation}</Alert>

      {previewEnabled ? (
        <div style={{ marginTop: "1rem" }}>
          <Alert variant="warning">{dict.courseDetail.devPreviewNotice}</Alert>
        </div>
      ) : null}

      <div className={styles.actionBar}>
        <Button variant="primary" disabled aria-disabled="true">
          {dict.courseDetail.applyNowDisabledLabel}
        </Button>

        {previewEnabled ? (
          <Link
            href={`/apply/${courseSlug}?lang=${locale}`}
            className={`${ui.btn} ${ui.btnOutline}`}
          >
            {dict.courseDetail.devPreviewButton}
          </Link>
        ) : null}

        <Link
          href={`/apply?lang=${locale}`}
          className={`${ui.btn} ${ui.btnOutline}`}
        >
          {dict.courseDetail.backToAllCourses}
        </Link>

        <Link
          href={`/?lang=${locale}`}
          className={`${ui.btn} ${ui.btnSecondary}`}
        >
          {dict.courseDetail.backToHomepage}
        </Link>
      </div>
    </Card>
  );
}
