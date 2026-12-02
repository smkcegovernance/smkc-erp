import enDictionary from "./en.json";
import mrDictionary from "./mr.json";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type SupportedLocale,
  type TranslationDictionary,
} from "@/types/i18n";

export const LOCALE_COOKIE_NAME = "smkc_locale";

const DICTIONARIES: Record<SupportedLocale, TranslationDictionary> = {
  en: enDictionary satisfies TranslationDictionary,
  mr: mrDictionary satisfies TranslationDictionary,
};

export function isSupportedLocale(value: string | undefined): value is SupportedLocale {
  return (
    value !== undefined &&
    (SUPPORTED_LOCALES as readonly string[]).includes(value)
  );
}

export function resolveLocale(
  queryLang?: string | string[],
  cookieLang?: string,
  headerLang?: string | null
): SupportedLocale {
  const normalizedQuery = Array.isArray(queryLang) ? queryLang[0] : queryLang;
  if (isSupportedLocale(normalizedQuery)) {
    return normalizedQuery;
  }
  if (isSupportedLocale(headerLang ?? undefined)) {
    return headerLang as SupportedLocale;
  }
  if (isSupportedLocale(cookieLang)) {
    return cookieLang;
  }
  return DEFAULT_LOCALE;
}

export function getDictionary(locale: SupportedLocale): TranslationDictionary {
  return DICTIONARIES[locale];
}
