import { legacyToArabicPath } from "@/lib/i18n/locale-path";
import { PERMANENT_REDIRECTS } from "@/lib/seo/permanent-redirects";

const OWN_HOSTS = new Set(["top1markting.com", "www.top1markting.com"]);
const ABSOLUTE_HTTP = /^https?:\/\//i;

/**
 * Points an internal CMS link straight at the URL the server already redirects it to
 * (same order as `src/server.ts`): permanent redirects, legacy unprefixed → `/ar`, trailing
 * slash. Also drops `utm_*` tracking params. External, non-HTTP and malformed hrefs
 * (whitespace / markup inside the attribute) are returned unchanged.
 */
export function normalizeInternalHref(href: string): string {
  const raw = href.trim();
  if (!raw || /[\s<>]/.test(raw)) return href;

  const isRootRelative = raw.startsWith("/") && !raw.startsWith("//");
  if (!isRootRelative && !ABSOLUTE_HTTP.test(raw)) return href;

  let url: URL;
  try {
    url = new URL(raw, "https://www.top1markting.com");
  } catch {
    return href;
  }
  if (!isRootRelative && !OWN_HOSTS.has(url.hostname.toLowerCase())) return href;

  for (const key of [...url.searchParams.keys()]) {
    if (/^utm_/i.test(key)) url.searchParams.delete(key);
  }

  const trimmed = url.pathname.replace(/\/+$/, "") || "/";
  let path =
    PERMANENT_REDIRECTS[trimmed] ??
    PERMANENT_REDIRECTS[url.pathname] ??
    legacyToArabicPath(url.pathname) ??
    trimmed;

  const seen = new Set<string>();
  while (PERMANENT_REDIRECTS[path] && !seen.has(path)) {
    seen.add(path);
    path = PERMANENT_REDIRECTS[path]!;
  }

  return `${path}${url.search}${url.hash}`;
}
