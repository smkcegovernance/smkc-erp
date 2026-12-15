import ui from "@/components/common/ui.module.css";
import { TrackingUnavailableNotice } from "@/components/public/TrackingUnavailableNotice";
import { getPortalDataMode } from "@/lib/api/config";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface TrackApplicationPageProps {
  searchParams: Promise<{ lang?: string | string[]; ref?: string | string[] }>;
}

export default async function TrackApplicationPage({
  searchParams,
}: TrackApplicationPageProps) {
  const resolvedSearchParams = await searchParams;
  const { locale, dict } = await getServerLocaleContext(
    resolvedSearchParams.lang
  );
  const dataMode = getPortalDataMode();

  if (dataMode === "external-api") {
    return (
      <div className={ui.container}>
        <TrackingUnavailableNotice locale={locale} dict={dict} />
      </div>
    );
  }

  // Server-side guard: strictly restrict sample tracking lookup to local dev mode.
  if (!isDevelopmentFormPreviewEnabled()) {
    return (
      <div className={ui.container}>
        <TrackingUnavailableNotice locale={locale} dict={dict} />
      </div>
    );
  }

  return (
    <div className={ui.container}>
      <TrackingUnavailableNotice locale={locale} dict={dict} />
    </div>
  );
}
