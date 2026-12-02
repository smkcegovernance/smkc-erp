import { BackNavigation } from "@/components/common/BackNavigation";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { Card, CardHeader } from "@/components/common/Card";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import shellStyles from "./PublicShell.module.css";

interface PlannedModuleNoticeProps {
  locale: SupportedLocale;
  dict: TranslationDictionary;
  title: string;
  body: string;
  extraNote?: string;
}

/**
 * Shared placeholder section for approved navigation routes whose full
 * interactive workflows are deferred to subsequent development phases.
 */
export function PlannedModuleNotice({
  locale,
  dict,
  title,
  body,
  extraNote,
}: PlannedModuleNoticeProps) {
  return (
    <div className={ui.container}>
      <PageHeading eyebrow={dict.organization.department} title={title} />
      <Card elevated>
        <CardHeader
          title={title}
          badge={
            <StatusBadge variant="pending">
              {dict.placeholderPages.statusBadge}
            </StatusBadge>
          }
        />
        <div className={ui.cardBody}>
          <p>{body}</p>
          {extraNote ? (
            <Alert variant="warning">{extraNote}</Alert>
          ) : (
            <Alert variant="info">{dict.placeholderPages.scheduledNote}</Alert>
          )}
          <div className={shellStyles.noticeActions}>
            <BackNavigation
              href="/"
              fallbackHref="/"
              label={dict.placeholderPages.backToHome}
              locale={locale}
              variant="secondary"
            />
          </div>
        </div>
      </Card>
    </div>
  );
}
