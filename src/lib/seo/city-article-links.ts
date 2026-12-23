import type { BlogPost } from "@/types/cms";
import { blogPostSlug } from "@/lib/cms/admin-utils";
import type { Locale } from "@/lib/i18n/locale";
import type { InternalLink } from "@/lib/seo/internal-links";
import { blogTitleSource, normalizeBlogTitle } from "@/lib/seo/blog-title";
import { stripMarkdownArtifacts } from "@/lib/seo/blog-utils";
import type { LandingPageContent } from "@/lib/seo/landing-pages";

const CITY_TOKENS = [
  "abu-dhabi",
  "buraidah",
  "riyadh",
  "jeddah",
  "dammam",
  "khobar",
  "qassim",
  "dubai",
  "sharjah",
] as const;

/** City token for a web-design or SEO city landing. National pages return null. */
export function landingCityToken(path: string): string | null {
  const match = path.match(/^\/(?:web-design|seo)-(.+)$/);
  if (!match) return null;
  const token = match[1];
  if (token === "saudi-arabia" || token === "services") return null;
  return CITY_TOKENS.includes(token as (typeof CITY_TOKENS)[number]) ? token : null;
}

function slugMatchesCity(slug: string, token: string): boolean {
  const normalized = slug.trim().toLowerCase();
  return new RegExp(`(?:^|[-_])${token}(?:$|[-_])`, "i").test(normalized) || normalized.includes(token);
}

/** Every published article whose slug names this city. */
export function cityArticleLinks(
  path: string,
  posts: Array<BlogPost & { id?: string }>,
  locale: Locale,
): InternalLink[] {
  const token = landingCityToken(path);
  if (!token) return [];
  const links: InternalLink[] = [];
  const seen = new Set<string>();
  for (const post of posts) {
    const slug = blogPostSlug({ slug: post.slug, id: post.id || post.slug || "" });
    if (!slug || seen.has(slug) || !slugMatchesCity(slug, token)) continue;
    seen.add(slug);
    const rawTitle =
      locale === "en"
        ? blogTitleSource(post.titleEn, post.metaTitleEn) || blogTitleSource(post.title, post.metaTitle)
        : blogTitleSource(post.title, post.metaTitle);
    const cleaned = stripMarkdownArtifacts(rawTitle).replace(/\*+/g, "").replace(/\s*\|\s*$/g, "").trim();
    const label = normalizeBlogTitle(cleaned, slug, locale);
    links.push({ href: `/blog/${slug}`, label });
  }
  return links;
}

/** Attach city articles and drop the short hardcoded blog subset from useful links. */
export function withCityArticleLinks(
  page: LandingPageContent,
  posts: Array<BlogPost & { id?: string }>,
  locale: Locale,
): LandingPageContent {
  const articles = cityArticleLinks(page.path, posts, locale);
  if (articles.length === 0) return page;
  return {
    ...page,
    cityArticleLinks: articles,
    relatedLinks: (page.relatedLinks ?? []).filter((link) => !link.href.startsWith("/blog/")),
  };
}
