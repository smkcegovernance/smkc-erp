import { cookies, headers } from "next/headers";
import { LOCALE_HEADER_NAME } from "@/proxy";
import {
  getDictionary,
  LOCALE_COOKIE_NAME,
  resolveLocale,
} from "@/translations";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";

export interface ServerLocaleContext {
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

/**
 * Resolves the active request locale consistently across layouts and pages,
 * reading URL search parameters (when passed), Proxy-forwarded headers, and cookies.
 */
export async function getServerLocaleContext(
  queryLang?: string | string[]
): Promise<ServerLocaleContext> {
  const headerStore = await headers();
  const cookieStore = await cookies();
  const locale = resolveLocale(
    queryLang,
    cookieStore.get(LOCALE_COOKIE_NAME)?.value,
    headerStore.get(LOCALE_HEADER_NAME)
  );

  return {
    locale,
    dict: getDictionary(locale),
  };
}
