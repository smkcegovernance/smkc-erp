import Link from "next/link";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./ApplicationFlows.module.css";

interface TrackingUnavailableNoticeProps {
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function TrackingUnavailableNotice({
  locale,
  dict,
}: TrackingUnavailableNoticeProps) {
  return (
    <div className={styles.stack}>
      <PageHeading
        eyebrow={dict.organization.department}
        title={dict.applicationTracking.pageTitle}
        actions={
          <StatusBadge variant="closed">
            {dict.applicationForm.unavailableBadge}
          </StatusBadge>
        }
      />

      <Card elevated>
        <CardHeader
          title={dict.applicationTracking.unavailableTitle}
          badge={
            <StatusBadge variant="pending">
              {dict.homepage.registrationStatusBadge}
            </StatusBadge>
          }
        />

        <Alert variant="warning">
          {dict.applicationTracking.unavailableBody}
        </Alert>

        <div className={styles.actionRow} style={{ marginTop: "1.25rem" }}>
          <Link
            href={`/?lang=${locale}`}
            className={`${ui.btn} ${ui.btnPrimary}`}
          >
            {dict.applicationAck.backToHomeButton}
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
