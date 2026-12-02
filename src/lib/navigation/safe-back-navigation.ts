import type { SupportedLocale } from "@/types/i18n";

const FORBIDDEN_QUERY_PARAM_KEYS = new Set([
  "fullname",
  "mobile",
  "mobilenumber",
  "email",
  "dob",
  "dateofbirth",
  "address",
  "addressline",
  "aadhaar",
  "aadhaarnumber",
  "bank",
  "bankaccount",
  "remarks",
  "rejectionreason",
  "reason",
]);

/**
 * Validates that a candidate return destination is a strict, relative internal route,
 * preventing external open redirects, protocol-relative URLs, or accidental PII params.
 */
export function isSafeInternalRoutePath(candidate?: string | null): boolean {
  if (!candidate || typeof candidate !== "string") {
    return false;
  }

  const trimmed = candidate.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return false;
  }

  // Disallow scheme prefixes even if percent-encoded early
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return false;
  }

  try {
    const parsed = new URL(trimmed, "https://smkc.local");
    if (parsed.origin !== "https://smkc.local") {
      return false;
    }

    for (const key of parsed.searchParams.keys()) {
      if (FORBIDDEN_QUERY_PARAM_KEYS.has(key.toLowerCase())) {
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}

export function withPreservedLocale(
  internalPath: string,
  locale: SupportedLocale
): string {
  if (!isSafeInternalRoutePath(internalPath)) {
    return locale === "en" ? "/?lang=en" : "/?lang=mr";
  }

  const parsed = new URL(internalPath, "https://smkc.local");
  parsed.searchParams.set("lang", locale);
  const query = parsed.searchParams.toString();
  return query ? `${parsed.pathname}?${query}` : parsed.pathname;
}

export function resolveSafeBackDestination(
  candidatePath: string | null | undefined,
  fallbackPath: string,
  locale: SupportedLocale,
  currentPath?: string
): string {
  const safeFallback = withPreservedLocale(fallbackPath, locale);

  if (!candidatePath || !isSafeInternalRoutePath(candidatePath)) {
    return safeFallback;
  }

  if (currentPath) {
    const candidatePathname = new URL(candidatePath, "https://smkc.local").pathname;
    const currentPathname = new URL(currentPath, "https://smkc.local").pathname;
    if (candidatePathname === currentPathname) {
      return safeFallback;
    }
  }

  return withPreservedLocale(candidatePath, locale);
}
