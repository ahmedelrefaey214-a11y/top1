/** Build responsive image URLs — prefer build-time /optimized-media, else original /media. */

import { optimizedMediaUrl } from "@/lib/cms/optimized-media";

const MEDIA_PATH = /^\/media\/[a-zA-Z0-9_-]+$/;

export function isMediaPath(src: string | undefined): src is string {
  if (!src || src.startsWith("data:") || src.startsWith("blob:")) return false;
  try {
    if (src.startsWith("/")) return MEDIA_PATH.test(src.split("?")[0] || "");
    const u = new URL(src, "https://www.top1markting.com");
    return u.pathname.startsWith("/media/") && MEDIA_PATH.test(u.pathname);
  } catch {
    return false;
  }
}

export function mediaPathOnly(src: string): string {
  if (src.startsWith("/")) return src.split("?")[0] || src;
  try {
    return new URL(src, "https://www.top1markting.com").pathname;
  } catch {
    return src;
  }
}

/**
 * Prefer prebuilt static WebP/JPEG under /optimized-media.
 * Fall back to original /media/{id} (no runtime sharp / query transforms).
 */
export function mediaVariant(src: string, width: number, format: "avif" | "webp" | "jpeg"): string {
  const path = mediaPathOnly(src);
  if (format === "avif") {
    // AVIF is not prebuilt (CPU-heavy); use WebP static or original.
    return optimizedMediaUrl(src, width, "webp") ?? path;
  }
  if (format === "webp" || format === "jpeg") {
    return optimizedMediaUrl(src, width, format) ?? path;
  }
  return path;
}

export function mediaSrcSet(
  src: string,
  widths: number[],
  format: "avif" | "webp" | "jpeg",
): string {
  return widths.map((w) => `${mediaVariant(src, w, format)} ${w}w`).join(", ");
}

/**
 * Keep width sets small: each (width × format) is a separate /media Function
 * invocation until the CDN warms. Visual quality stays the same.
 */
export const HERO_MEDIA_WIDTHS = [640, 960] as const;

/** Widths for card images (services / portfolio tiles). */
export const CARD_MEDIA_WIDTHS = [480, 960] as const;

export const HERO_IMAGE_SIZES = "(max-width: 1024px) 100vw, 560px";

/** Single hero preload aligned with SiteImage media picture sources. */
export function heroMediaPreloadLinks(
  heroUrl: string,
  absoluteImageUrl: (src: string) => string,
): Array<Record<string, string>> | undefined {
  if (!heroUrl || heroUrl.startsWith("data:")) return undefined;
  if (isMediaPath(heroUrl)) {
    return [
      {
        rel: "preload",
        as: "image",
        type: "image/webp",
        href: mediaVariant(heroUrl, 960, "webp"),
        fetchPriority: "high",
      },
    ];
  }
  if (heroUrl.includes("hero-top1-v3")) {
    // Single preload only — imageSrcSet+href together made Head emit two <link> tags.
    return [
      {
        rel: "preload",
        as: "image",
        type: "image/webp",
        href: "/hero-top1-v3-800.webp",
        fetchPriority: "high",
      },
    ];
  }
  const href = absoluteImageUrl(heroUrl);
  if (!href || href.startsWith("data:")) return undefined;
  return [{ rel: "preload", as: "image", type: "image/webp", href, fetchPriority: "high" }];
}
