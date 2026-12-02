export interface PublicNavItemConfig {
  id: "home" | "apply-online" | "track-application" | "contact-us";
  href: string;
  translationKey: "home" | "applyOnline" | "trackApplication" | "contactUs";
}

/**
 * Approved public portal navigation structure.
 * Note: Separate Department Information and Skill Training tabs are intentionally omitted.
 * Public pages will be implemented in Phase 1 after SMKC ERP design references are provided.
 */
export const PUBLIC_NAVIGATION_ITEMS: readonly PublicNavItemConfig[] = [
  { id: "home", href: "/", translationKey: "home" },
  { id: "apply-online", href: "/apply", translationKey: "applyOnline" },
  {
    id: "track-application",
    href: "/track-application",
    translationKey: "trackApplication",
  },
  { id: "contact-us", href: "/contact", translationKey: "contactUs" },
] as const;
