import { StatusBadge } from "@/components/common/Feedback";
import { getVerificationStatusConfig } from "@/config/scrutiny.config";
import type { SupportedLocale } from "@/types/i18n";
import type { VerificationStatusCode } from "@/types/scrutiny";

interface VerificationStatusBadgeProps {
  status: VerificationStatusCode;
  locale: SupportedLocale;
}

export function VerificationStatusBadge({
  status,
  locale,
}: VerificationStatusBadgeProps) {
  const cfg = getVerificationStatusConfig(status);

  return (
    <StatusBadge variant={cfg.badgeVariant}>
      <span aria-hidden="true">{cfg.symbol}</span>
      <span>{locale === "mr" ? cfg.labelMr : cfg.labelEn}</span>
    </StatusBadge>
  );
}
