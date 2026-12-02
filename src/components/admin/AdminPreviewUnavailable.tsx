import Link from "next/link";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./AdminPortal.module.css";

interface AdminPreviewUnavailableProps {
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function AdminPreviewUnavailable({
  locale,
  dict,
}: AdminPreviewUnavailableProps) {
  return (
    <div className={ui.container} style={{ paddingBlock: "2.5rem" }}>
      <PageHeading
        eyebrow={dict.organization.name}
        title={dict.adminPortal.unavailableTitle}
        actions={
          <StatusBadge variant="closed">
            {dict.adminPortal.unavailableBadge}
          </StatusBadge>
        }
      />

      <Card elevated>
        <CardHeader
          title={dict.adminPortal.unavailableTitle}
          badge={
            <StatusBadge variant="pending">
              {dict.adminPortal.authPendingBadge}
            </StatusBadge>
          }
        />

        <Alert variant="warning">{dict.adminPortal.unavailableBody}</Alert>

        <div className={styles.headerRight} style={{ marginTop: "1.25rem" }}>
          <Link
            href={`/admin/login?lang=${locale}`}
            className={`${ui.btn} ${ui.btnPrimary}`}
          >
            {dict.adminPortal.returnToLoginButton}
          </Link>
          <Link
            href={`/?lang=${locale}`}
            className={`${ui.btn} ${ui.btnOutline}`}
          >
            {dict.adminPortal.backToPublicPortalButton}
          </Link>
        </div>
      </Card>
    </div>
  );
}
