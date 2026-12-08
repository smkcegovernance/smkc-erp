import { StatusBadge } from "@/components/common/Feedback";
import { getApplicationStatusConfig } from "@/config/application-status.config";
import type { ApplicationStatusCode } from "@/types/application-status";
import type { SupportedLocale } from "@/types/i18n";

interface ApplicationStatusBadgeProps {
  status: ApplicationStatusCode;
  locale: SupportedLocale;
}

export function ApplicationStatusBadge({
  status,
  locale,
}: ApplicationStatusBadgeProps) {
  const cfg =
    getApplicationStatusConfig(status) ??
    getApplicationStatusConfig("SUBMITTED")!;

  return (
    <StatusBadge variant={cfg.statusVariant}>
      <span aria-hidden="true">{cfg.iconSymbol}</span>
      <span>{locale === "mr" ? cfg.labelMr : cfg.labelEn}</span>
    </StatusBadge>
  );
}
