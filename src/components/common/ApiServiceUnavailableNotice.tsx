import { Alert } from "@/components/common/Feedback";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";

interface ApiServiceUnavailableNoticeProps {
  locale: SupportedLocale;
  dict: TranslationDictionary;
  messageEn?: string;
  messageMr?: string;
  correlationId?: string | null;
}

export function ApiServiceUnavailableNotice({
  locale,
  dict,
  messageEn,
  messageMr,
  correlationId,
}: ApiServiceUnavailableNoticeProps) {
  const detail =
    locale === "mr"
      ? (messageMr ?? dict.portalApi.serviceUnavailableBody)
      : (messageEn ?? dict.portalApi.serviceUnavailableBody);

  return (
    <Alert variant="error" title={dict.portalApi.serviceUnavailableTitle}>
      <p style={{ margin: 0 }}>{detail}</p>
      {correlationId ? (
        <p
          style={{
            margin: "0.5rem 0 0",
            fontSize: "0.8125rem",
            fontFamily: "var(--smkc-font-mono, monospace)",
          }}
        >
          {dict.portalApi.correlationIdLabel} {correlationId}
        </p>
      ) : null}
    </Alert>
  );
}
