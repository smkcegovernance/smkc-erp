import { PlannedModuleNotice } from "@/components/public/PlannedModuleNotice";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

interface PageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function ContactPlaceholderPage({
  searchParams,
}: PageProps) {
  const { lang } = await searchParams;
  const { locale, dict } = await getServerLocaleContext(lang);

  return (
    <PlannedModuleNotice
      locale={locale}
      dict={dict}
      title={dict.placeholderPages.contactUsTitle}
      body={dict.placeholderPages.contactUsBody}
      extraNote={dict.placeholderPages.contactPendingNote}
    />
  );
}
