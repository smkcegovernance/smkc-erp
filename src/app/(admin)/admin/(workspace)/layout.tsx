import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { AdminPreviewUnavailable } from "@/components/admin/AdminPreviewUnavailable";
import { AdminWorkspaceShell } from "@/components/admin/AdminWorkspaceShell";
import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import ui from "@/components/common/ui.module.css";
import { DEFAULT_PROGRAMME_CODE } from "@/config/programme.config";
import { getAdminPortalDataset } from "@/lib/admin/admin-portal-data";
import { fetchExternalAdminApplications } from "@/lib/api/admin-api";
import {
  mapExternalAdminUserToProfile,
  mapExternalSummaryToScrutinyRecord,
} from "@/lib/api/admin-mapper";
import {
  resolveExternalAdminSession,
  type ExternalAdminUserDto,
} from "@/lib/api/auth-api";
import { getBffSessionToken } from "@/lib/api/bff-helpers";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import { resolveOptionalAdminSession } from "@/lib/auth/server-auth";
import { getAllCourseDetails } from "@/lib/courses/course-detail";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";
import type { AdminScrutinyRecord } from "@/types/scrutiny";

export const dynamic = "force-dynamic";

export default async function AdminWorkspaceLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { locale, dict } = await getServerLocaleContext();
  const dataMode = getPortalDataMode();

  if (dataMode === "external-api") {
    const token = await getBffSessionToken();
    if (!token) {
      redirect(`/admin/login?lang=${locale}&sessionExpired=1`);
    }

    let user: ExternalAdminUserDto | null = null;
    let liveRecords: AdminScrutinyRecord[] = [];
    let redirectExpired = false;
    let apiFailed = false;
    let apiErr: PortalApiError | null = null;

    try {
      const sessionRes = await resolveExternalAdminSession(token);
      const appsRes = await fetchExternalAdminApplications(token, {
        programmeCode: DEFAULT_PROGRAMME_CODE,
      });
      user = sessionRes.data.user;
      const courses = getAllCourseDetails();
      liveRecords = appsRes.data.map((summary) =>
        mapExternalSummaryToScrutinyRecord(summary, courses)
      );
    } catch (err) {
      if (
        err instanceof PortalApiError &&
        (err.code === "UNAUTHORIZED_OPERATION" ||
          err.code === "FORBIDDEN_OPERATION")
      ) {
        redirectExpired = true;
      } else {
        apiFailed = true;
        apiErr = err instanceof PortalApiError ? err : null;
      }
    }

    if (redirectExpired) {
      redirect(`/admin/login?lang=${locale}&sessionExpired=1`);
    }

    if (apiFailed || !user) {
      return (
        <main className={ui.container} style={{ paddingBlock: "2rem" }}>
          <ApiServiceUnavailableNotice
            locale={locale}
            dict={dict}
            messageEn={apiErr?.messageEn}
            messageMr={apiErr?.messageMr}
            correlationId={apiErr?.correlationId}
          />
        </main>
      );
    }

    const baseDataset = getAdminPortalDataset(DEFAULT_PROGRAMME_CODE);

    return (
      <Suspense fallback={null}>
        <AdminWorkspaceShell
          locale={locale}
          dict={dict}
          initialScrutinyRecords={liveRecords}
          programmes={baseDataset.programmes}
          courses={baseDataset.courses}
          defaultProgrammeCode={DEFAULT_PROGRAMME_CODE}
          authenticatedProfile={mapExternalAdminUserToProfile(user)}
          csrfToken={null}
          dataMode="external-api"
        >
          {children}
        </AdminWorkspaceShell>
      </Suspense>
    );
  }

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
        dataMode="mock"
      >
        {children}
      </AdminWorkspaceShell>
    </Suspense>
  );
}
