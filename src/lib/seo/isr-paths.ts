import { SEO_LANDING_PAGES } from "@/lib/seo/landing-pages";

/** ISR revalidate interval for phase-1 public pages (seconds). */
export const PUBLIC_ISR_SECONDS = 600; // 10 minutes

/**
 * Phase-1 public paths that should be CDN/ISR cached.
 * Locale is always from URL (`/ar`, `/en`) — never from cookies.
 */
export function phase1PublicPaths(): string[] {
  const landings = SEO_LANDING_PAGES.flatMap((p) => [`/ar${p.path}`, `/en${p.path}`]);
  return [
    "/ar",
    "/en",
    "/ar/services",
    "/en/services",
    "/ar/blog",
    "/en/blog",
    ...landings,
  ];
}

/** Paths that must never use ISR (always dynamic). */
export const DYNAMIC_PATH_PREFIXES = [
  "/admin",
  "/api",
  "/media",
  "/ar/contact",
  "/en/contact",
  "/contact",
] as const;

export function isDynamicPath(pathname: string): boolean {
  const path = (pathname.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  return DYNAMIC_PATH_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}
