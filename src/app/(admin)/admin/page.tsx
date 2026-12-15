import { redirect } from "next/navigation";
import { resolveExternalAdminSession } from "@/lib/api/auth-api";
import { getBffSessionToken } from "@/lib/api/bff-helpers";
import { getPortalDataMode } from "@/lib/api/config";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface AdminIndexPageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function AdminRootRedirectPage({
  searchParams,
}: AdminIndexPageProps) {
  const resolvedSearchParams = await searchParams;
  const { locale } = await getServerLocaleContext(resolvedSearchParams.lang);

  if (getPortalDataMode() === "external-api") {
    const token = await getBffSessionToken();
    if (token) {
      try {
        const session = await resolveExternalAdminSession(token);
        if (session.data.authenticated) {
          redirect(`/admin/dashboard?lang=${locale}`);
        }
      } catch {
        redirect(`/admin/login?lang=${locale}&sessionExpired=1`);
      }
    }
  }

  redirect(`/admin/login?lang=${locale}`);
}
