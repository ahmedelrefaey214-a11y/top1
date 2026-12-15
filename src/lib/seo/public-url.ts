import { SITE_PRODUCTION_URL } from "@/lib/site-config";

/** Percent-encode each path segment so canonical, sitemap, and hreflang stay byte-identical. */
export function encodePublicPath(path: string): string {
  const raw = path.startsWith("/") ? path : `/${path}`;
  const trimmed = raw.replace(/\/+$/, "") || "/";
  if (trimmed === "/") return "/";
  return trimmed
    .split("/")
    .map((segment, index) => {
      if (index === 0) return "";
      try {
        return encodeURIComponent(decodeURIComponent(segment));
      } catch {
        return encodeURIComponent(segment);
      }
    })
    .join("/");
}

function absoluteWithBase(path: string, base: string): string {
  return `${base.replace(/\/$/, "")}${encodePublicPath(path)}`;
}

/** Canonical / hreflang / OG URL — same production host and encoding as the sitemap. */
export function absolutePublicUrl(path: string): string {
  return absoluteWithBase(path, SITE_PRODUCTION_URL);
}

/** Sitemap loc — always the official production host. */
export function absoluteSitemapPublicUrl(path: string): string {
  return absoluteWithBase(path, SITE_PRODUCTION_URL);
}
