import { Suspense, type ReactNode } from "react";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import { DEFAULT_PROGRAMME_CODE } from "@/config/programme.config";
import { getAdminPortalDataset } from "@/lib/admin/admin-portal-data";
import { resolveOptionalAdminSession } from "@/lib/auth/server-auth";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

export default async function AdminWorkspaceLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { locale, dict } = await getServerLocaleContext();

  // Strict server-side authorization gate: outside authorized local development mode,
  // never render the admin workspace chrome or serialize synthetic admin route data.
  if (!isDevelopmentFormPreviewEnabled()) {
    return <AdminPreviewUnavailable locale={locale} dict={dict} />;
  }

  const [dataset, sessionContext] = await Promise.all([
    Promise.resolve(getAdminPortalDataset(DEFAULT_PROGRAMME_CODE)),
    resolveOptionalAdminSession(),
  ]);

  return (
    <Suspense fallback={null}>
      <AdminWorkspaceShell
        locale={locale}
        dict={dict}
        initialScrutinyRecords={dataset.scrutinyRecords}
        programmes={dataset.programmes}
        courses={dataset.courses}
        defaultProgrammeCode={DEFAULT_PROGRAMME_CODE}
        authenticatedProfile={sessionContext?.user ?? null}
        csrfToken={sessionContext?.session.csrfToken ?? null}
      >
        {children}
      </AdminWorkspaceShell>
    </Suspense>
  );
}
