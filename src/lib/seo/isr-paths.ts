import { SEO_LANDING_PAGES } from "@/lib/seo/landing-pages";
import { CONTENT_ISR_SECONDS, LONG_ISR_SECONDS } from "@/lib/seo/isr-ttl";

export { CONTENT_ISR_SECONDS, LONG_ISR_SECONDS };

/** @deprecated Prefer CONTENT_ISR_SECONDS — kept for older imports. */
export const PUBLIC_ISR_SECONDS = CONTENT_ISR_SECONDS;

function localePairs(path: string): string[] {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (clean === "/") return ["/ar", "/en"];
  return [`/ar${clean}`, `/en${clean}`];
}

/**
 * Paths purged by Publish & Refresh (`paths: "phase1"`).
 * Individual blog/portfolio slugs are passed as `extraPaths` from the admin editor.
 * Locale is always from the URL (`/ar`, `/en`) — never cookies.
 */
export function phase1PublicPaths(): string[] {
  const landings = SEO_LANDING_PAGES.flatMap((p) => localePairs(p.path));
  return [
    "/ar",
    "/en",
    ...localePairs("/services"),
    ...localePairs("/portfolio"),
    ...localePairs("/blog"),
    ...localePairs("/about"),
    ...localePairs("/privacy"),
    ...localePairs("/terms"),
    ...localePairs("/contact"),
    "/contact",
    "/sitemap.xml",
    ...landings,
  ];
}

/** Paths that must never use ISR (always dynamic). Contact is ISR — form POST stays on /api/leads. */
export const DYNAMIC_PATH_PREFIXES = ["/admin", "/api", "/media"] as const;

export function isDynamicPath(pathname: string): boolean {
  const path = (pathname.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  return DYNAMIC_PATH_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}

/** Extra paths to revalidate after publishing a blog post (list + post + sitemap). */
export function blogPublishExtraPaths(slug: string): string[] {
  const clean = slug.trim().replace(/^\/+|\/+$/g, "");
  if (!clean) {
    return ["/ar/blog", "/en/blog", "/sitemap.xml"];
  }
  return [
    `/ar/blog/${clean}`,
    `/en/blog/${clean}`,
    "/ar/blog",
    "/en/blog",
    "/sitemap.xml",
  ];
}
