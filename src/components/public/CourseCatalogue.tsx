import { getCourseCatalogueItems } from "@/lib/courses/catalogue";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { CourseCatalogueClient } from "./CourseCatalogueClient";

interface CourseCatalogueProps {
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

/**
 * Server Component wrapper that reads the validated course configuration
 * and passes pre-mapped catalogue records to the interactive client view.
 */
export function CourseCatalogue({ locale, dict }: CourseCatalogueProps) {
  const courses = getCourseCatalogueItems();

  return (
    <CourseCatalogueClient
      courses={courses}
      locale={locale}
      labels={dict.catalogue}
    />
  );
}
