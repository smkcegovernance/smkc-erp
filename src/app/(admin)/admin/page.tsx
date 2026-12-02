import { redirect } from "next/navigation";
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

  redirect(`/admin/login?lang=${locale}`);
}
