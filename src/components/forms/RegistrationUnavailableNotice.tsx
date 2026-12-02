import Link from "next/link";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import type { CourseDetailViewModel } from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationForm.module.css";

interface RegistrationUnavailableNoticeProps {
  course: CourseDetailViewModel;
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function RegistrationUnavailableNotice({
  course,
  locale,
  dict,
}: RegistrationUnavailableNoticeProps) {
  return (
    <div className={`${ui.container} ${styles.formShell}`}>
      <PageHeading
        eyebrow={dict.organization.initialProgramme}
        title={course.courseName}
        actions={
          <StatusBadge variant="pending">
            {dict.homepage.registrationStatusBadge}
          </StatusBadge>
        }
      />

      <Card elevated>
        <CardHeader
          title={dict.applicationForm.unavailableTitle}
          badge={
            <StatusBadge variant="closed">
              {dict.applicationForm.unavailableBadge}
            </StatusBadge>
          }
        />

        <Alert variant="warning">{dict.applicationForm.unavailableBody}</Alert>

        <div className={styles.navButtonGroup} style={{ marginTop: "1.25rem" }}>
          <Link
            href={`/courses/${course.slug}?lang=${locale}`}
            className={`${ui.btn} ${ui.btnPrimary}`}
          >
            {dict.applicationForm.nav.returnToCourseButton}
          </Link>
          <Link
            href={`/apply?lang=${locale}`}
            className={`${ui.btn} ${ui.btnOutline}`}
          >
            {dict.courseDetail.backToAllCourses}
          </Link>
        </div>
      </Card>
    </div>
  );
}
