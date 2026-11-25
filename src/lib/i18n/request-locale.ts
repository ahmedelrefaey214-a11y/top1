import { DEFAULT_LOCALE, parseLocaleCookie, type Locale } from "@/lib/i18n/locale";
import { getPathLocale, isLocaleExemptPath } from "@/lib/i18n/locale-path";

/**
 * Locale for SSR/head:
 * - Public pages: URL path only (`/ar/...` → ar, `/en/...` → en). Never cookies.
 * - Admin / exempt paths: cookie fallback (client or server).
 *
 * This keeps public HTML cacheable (ISR/CDN) because responses do not vary by cookie.
 */
export async function resolveRequestLocale(pathnameHint?: string): Promise<Locale> {
  const path = pathnameHint || (typeof window !== "undefined" ? window.location.pathname : "");

  // Public locale URLs — path wins, no cookie dependency.
  if (path.startsWith("/ar") || path.startsWith("/en")) {
    return getPathLocale(path);
  }

  // Unprefixed public URLs (legacy) are Arabic until 301 → /ar/...
  if (path && !isLocaleExemptPath(path)) {
    return getPathLocale(path);
  }

  // Admin / API / media / client-only: cookie is OK (these stay dynamic).
  if (!import.meta.env.SSR && typeof document !== "undefined") {
    return parseLocaleCookie(document.cookie);
  }

  if (import.meta.env.SSR && isLocaleExemptPath(path || "/admin")) {
    try {
      const { readLocaleCookieFn } = await import("@/lib/i18n/locale-cookie.functions");
      return await readLocaleCookieFn();
    } catch {
      return DEFAULT_LOCALE;
    }
  }

  return DEFAULT_LOCALE;
}
