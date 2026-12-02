import ui from "@/components/common/ui.module.css";
import { ApplicationTrackingShell } from "@/components/public/ApplicationTrackingShell";
import { TrackingUnavailableNotice } from "@/components/public/TrackingUnavailableNotice";
import { isValidDemoReferenceSyntax } from "@/config/application-status.config";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface TrackApplicationPageProps {
  searchParams: Promise<{
    lang?: string | string[];
    demoRef?: string | string[];
  }>;
}

export default async function TrackApplicationPage({
  searchParams,
}: TrackApplicationPageProps) {
  const resolvedSearchParams = await searchParams;
  const { locale, dict } = await getServerLocaleContext(
    resolvedSearchParams.lang
  );

  // Server-side guard: outside local dev mode, display unavailable notice with zero sample fixtures.
  if (!isDevelopmentFormPreviewEnabled()) {
    return (
      <div className={ui.container}>
        <TrackingUnavailableNotice locale={locale} dict={dict} />
      </div>
    );
  }

  const rawDemoRef = Array.isArray(resolvedSearchParams.demoRef)
    ? resolvedSearchParams.demoRef[0]
    : resolvedSearchParams.demoRef;
  const initialDemoRef =
    rawDemoRef && isValidDemoReferenceSyntax(rawDemoRef)
      ? rawDemoRef.trim().toUpperCase()
      : "";

  return (
    <div className={ui.container}>
      <ApplicationTrackingShell
        initialDemoRef={initialDemoRef}
        locale={locale}
        dict={dict}
      />
    </div>
  );
}
