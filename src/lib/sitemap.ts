import { blogPostSlug, flattenTitle, portfolioItemSlug, authorSlug } from "@/lib/cms/admin-utils";
import { PERMANENT_REDIRECTS } from "@/lib/seo/permanent-redirects";
import { getPublicStaticSitemapPaths } from "@/lib/seo/public-sitemap-paths";
import { preferredServiceSlug } from "@/lib/seo/service-slug-aliases";
import { absoluteImageUrl } from "@/lib/seo";
import { withLocalePrefix, stripLocalePrefix } from "@/lib/i18n/locale-path";
import { SITE_PRODUCTION_URL } from "@/lib/site-config";
import { absoluteSitemapPublicUrl, encodePublicPath } from "@/lib/seo/public-url";
import type { Author, BlogPost, PortfolioItem, Service, WithId } from "@/types/cms";

export type SitemapImage = {
  loc: string;
  title?: string;
  caption?: string;
};

export type SitemapEntry = {
  path: string;
  changefreq: "daily" | "weekly" | "monthly" | "yearly";
  priority: string;
  lastmod?: string;
  images?: SitemapImage[];
};

/** Sitemap locs always use the official production host — never localhost/vercel previews. */
export function absoluteSitemapUrl(path: string): string {
  return absoluteSitemapPublicUrl(encodePublicPath(path));
}

/** Image URLs in sitemap must be absolute and production-safe. */
function sitemapImageLoc(src: string): string {
  const absolute = absoluteImageUrl(src);
  return absolute
    .replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i, SITE_PRODUCTION_URL.replace(/\/$/, ""))
    .replace(/^https?:\/\/[^/]*vercel\.app/i, SITE_PRODUCTION_URL.replace(/\/$/, ""));
}

function toLastmod(value?: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString();
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function isExcludedDynamicPath(path: string): boolean {
  if (path.startsWith("/admin") || path.startsWith("/api") || path.startsWith("/media")) {
    return true;
  }
  if (PERMANENT_REDIRECTS[path]) return true;
  return false;
}

/** Arabic `/ar` + English `/en` mirrors for every public URL. */
function withLocaleMirrors(entries: SitemapEntry[]): SitemapEntry[] {
  const out: SitemapEntry[] = [];
  const seen = new Set<string>();
  for (const entry of entries) {
    for (const locale of ["ar", "en"] as const) {
      const localized = { ...entry, path: withLocalePrefix(locale, entry.path) };
      if (seen.has(localized.path)) continue;
      seen.add(localized.path);
      out.push(localized);
    }
  }
  return out;
}

/**
 * Content revision stamp for static/landing URLs that have no CMS `updatedAt`.
 * Bump when static copy in landing-pages / core routes changes (not build time).
 */
export const STATIC_CONTENT_LASTMOD = "2026-12-09T00:45:00.000Z";

export function buildSitemapEntries(input: {
  services: WithId<Service>[];
  blog: WithId<BlogPost>[];
  portfolio: WithId<PortfolioItem>[];
  authors?: WithId<Author>[];
  pages?: Array<{ slug?: string; id?: string; updatedAt?: string }>;
}): SitemapEntry[] {
  const pageLastmod = new Map<string, string>();
  for (const page of input.pages ?? []) {
    const stamp = toLastmod(page.updatedAt);
    if (!stamp) continue;
    if (page.slug) pageLastmod.set(page.slug === "home" ? "/" : `/${page.slug}`, stamp);
    if (page.id) pageLastmod.set(page.id === "home" ? "/" : `/${page.id}`, stamp);
  }

  const staticPages: SitemapEntry[] = getPublicStaticSitemapPaths().map((p) => ({
    path: p.path,
    changefreq: p.changefreq,
    priority: p.priority,
    lastmod: pageLastmod.get(p.path) ?? STATIC_CONTENT_LASTMOD,
  }));

  const servicePages: SitemapEntry[] = input.services.map((service) => ({
    path: `/services/${preferredServiceSlug(service.slug || service.id)}`,
    changefreq: "monthly" as const,
    priority: "0.65",
    lastmod: toLastmod(service.updatedAt),
    images: service.imageUrl
      ? [{ loc: service.imageUrl, title: service.title }]
      : undefined,
  }));

  const blogPages: SitemapEntry[] = input.blog.map((post) => ({
    path: `/blog/${blogPostSlug(post)}`,
    changefreq: "monthly" as const,
    priority: "0.6",
    lastmod: toLastmod(post.updatedAt ?? post.publishedAt ?? post.createdAt),
    images: post.featuredImage
      ? [
          {
            loc: post.featuredImage,
            title: post.title,
            caption: post.featuredImageAlt || post.excerpt,
          },
        ]
      : undefined,
  }));

  const portfolioPages: SitemapEntry[] = input.portfolio.map((item) => ({
    path: `/portfolio/${portfolioItemSlug(item)}`,
    changefreq: "monthly" as const,
    priority: "0.6",
    lastmod: toLastmod(item.updatedAt),
    images: item.imageUrl
      ? [{ loc: item.imageUrl, title: flattenTitle(item.title), caption: item.description }]
      : undefined,
  }));

  const authorPages: SitemapEntry[] = (input.authors ?? []).map((author) => ({
    path: `/authors/${authorSlug(author)}`,
    changefreq: "monthly" as const,
    priority: "0.55",
    lastmod: toLastmod(author.updatedAt),
  }));

  const seen = new Set<string>();
  const arabicOnly = [
    ...staticPages,
    ...servicePages,
    ...blogPages,
    ...portfolioPages,
    ...authorPages,
  ].filter((entry) => {
    if (seen.has(entry.path)) return false;
    if (isExcludedDynamicPath(entry.path)) return false;
    seen.add(entry.path);
    return true;
  });

  return withLocaleMirrors(arabicOnly);
}

function xhtmlAlternates(path: string): string {
  const base = stripLocalePrefix(path);
  const ar = withLocalePrefix("ar", base);
  const en = withLocalePrefix("en", base);
  return `
    <xhtml:link rel="alternate" hreflang="ar" href="${escapeXml(absoluteSitemapUrl(ar))}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(absoluteSitemapUrl(en))}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(absoluteSitemapUrl(en))}"/>`;
}

export function renderSitemapXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map((entry) => {
      const lastmod = entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : "";
      const images =
        entry.images
          ?.filter((img) => Boolean(img.loc))
          .map((img) => {
            const loc = escapeXml(sitemapImageLoc(img.loc));
            const title = img.title ? `\n      <image:title>${escapeXml(img.title)}</image:title>` : "";
            const caption = img.caption
              ? `\n      <image:caption>${escapeXml(img.caption.slice(0, 200))}</image:caption>`
              : "";
            return `\n    <image:image>\n      <image:loc>${loc}</image:loc>${title}${caption}\n    </image:image>`;
          })
          .join("") ?? "";
      return `  <url>
    <loc>${escapeXml(absoluteSitemapUrl(entry.path))}</loc>${xhtmlAlternates(entry.path)}${lastmod}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>${images}
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>`;
}
