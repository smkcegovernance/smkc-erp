import ui from "@/components/common/ui.module.css";
import { ApplicationTrackingShell } from "@/components/public/ApplicationTrackingShell";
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

  const rawRef = Array.isArray(resolvedSearchParams.ref)
    ? resolvedSearchParams.ref[0]
    : resolvedSearchParams.ref;

  if (dataMode === "external-api") {
    return (
      <div className={ui.container}>
        <ApplicationTrackingShell
          initialDemoRef={rawRef?.trim() ?? ""}
          locale={locale}
          dict={dict}
          dataMode="external-api"
        />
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
      <ApplicationTrackingShell
        initialDemoRef={rawRef?.trim() ?? ""}
        locale={locale}
        dict={dict}
        dataMode="mock"
      />
    </div>
  );
}
