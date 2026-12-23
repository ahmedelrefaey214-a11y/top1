import { blogPostSlug } from "@/lib/cms/admin-utils";
import {
  getAuthors,
  getBlogPostBySlug,
  getBlogPosts,
  getBlogPostsStrict,
  getPortfolio,
  getPortfolioItemBySlug,
  getServiceBySlug,
  getServices,
  getServicesStrict,
} from "@/lib/cms/content-service";
import { FALLBACK_BLOG_POSTS, FALLBACK_SERVICES } from "@/lib/cms/fallback-data";
import { sanitizeCmsHtml } from "@/lib/server/sanitize-cms-html";
import { getRelatedPosts } from "@/lib/seo/blog-utils";
import { serviceSlugCandidates } from "@/lib/seo/service-slug-aliases";
import type { Author, BlogPost, PortfolioItem, Service, WithId } from "@/types/cms";

function sanitizeFallbackPost(post: WithId<BlogPost>): WithId<BlogPost> {
  return {
    ...post,
    content: post.content ? sanitizeCmsHtml(post.content) : post.content,
  };
}

function sanitizeService(service: WithId<Service>): WithId<Service> {
  if (!service.description || !/<[a-z][\s\S]*>/i.test(service.description)) {
    return service;
  }
  return {
    ...service,
    description: sanitizeCmsHtml(service.description),
  };
}

/**
 * The CMS is the source of truth: when it answers and the slug is not published, return null
 * (a real 404). Demo fallback content is only used when the CMS throws (unconfigured / network /
 * timeout) or returns no items at all — the same rule the sitemap uses.
 */
export async function resolvePublishedOrFallback<T>(
  listPublishedStrict: () => Promise<T[]>,
  matches: (item: T) => boolean,
  fallback: () => T | null,
): Promise<T | null> {
  let published: T[];
  try {
    published = await listPublishedStrict();
  } catch {
    return fallback();
  }
  if (published.length === 0) return fallback();
  return published.find(matches) ?? null;
}

export async function loadServiceForSeo(slug: string): Promise<WithId<Service> | null> {
  const candidates = serviceSlugCandidates(slug);
  const matches = (s: WithId<Service>) =>
    candidates.includes(s.slug) || candidates.includes(s.id) || s.slug === slug || s.id === slug;

  for (const candidate of candidates) {
    const fromDb = await getServiceBySlug(candidate);
    if (fromDb) return sanitizeService(fromDb);
  }

  const resolved = await resolvePublishedOrFallback(getServicesStrict, matches, () => {
    const fallback = FALLBACK_SERVICES.find(matches);
    return fallback ? { ...fallback } : null;
  });
  return resolved ? sanitizeService(resolved) : null;
}

export async function loadBlogPostForSeo(slug: string): Promise<WithId<BlogPost> | null> {
  const fromDb = await getBlogPostBySlug(slug);
  if (fromDb) return fromDb;

  let normalized = slug;
  try {
    normalized = decodeURIComponent(slug).trim().toLowerCase();
  } catch {
    normalized = slug.trim().toLowerCase();
  }
  return resolvePublishedOrFallback(
    getBlogPostsStrict,
    (p) =>
      blogPostSlug(p) === normalized ||
      p.id.toLowerCase() === normalized ||
      (!!p.slug && encodeURIComponent(p.slug).toLowerCase() === slug.toLowerCase()),
    () => {
      const fallback = FALLBACK_BLOG_POSTS.find(
        (p) => blogPostSlug(p) === normalized || p.id.toLowerCase() === normalized,
      );
      return fallback ? sanitizeFallbackPost({ ...fallback }) : null;
    },
  );
}

export async function loadBlogPostRouteForSeo(slug: string): Promise<{
  post: WithId<BlogPost> | null;
  related: WithId<BlogPost>[];
}> {
  const post = await loadBlogPostForSeo(slug);
  if (!post) return { post: null, related: [] };
  const published = await getBlogPosts();
  const all =
    published.length > 0
      ? published
      : FALLBACK_BLOG_POSTS.map((item) => sanitizeFallbackPost({ ...item }));
  return { post, related: getRelatedPosts(post, all, 3) };
}

export async function loadPortfolioItemForSeo(slug: string): Promise<WithId<PortfolioItem> | null> {
  return getPortfolioItemBySlug(slug);
}

export async function loadSitemapEntries(): Promise<{
  services: WithId<Service>[];
  blog: WithId<BlogPost>[];
  portfolio: WithId<PortfolioItem>[];
  authors: WithId<Author>[];
  pages: WithId<import("@/types/cms").CmsPage>[];
}> {
  const { getPublishedPages } = await import("@/lib/cms/content-service");
  const settled = await Promise.allSettled([
    getServices(),
    getBlogPosts(),
    getPortfolio(),
    getAuthors(),
    getPublishedPages(),
  ]);

  const services =
    settled[0].status === "fulfilled" && settled[0].value.length > 0
      ? settled[0].value
      : FALLBACK_SERVICES.map((s) => ({ ...s }));
  const blog =
    settled[1].status === "fulfilled" && settled[1].value.length > 0
      ? settled[1].value
      : FALLBACK_BLOG_POSTS.map((p) => ({ ...p }));
  const portfolio = settled[2].status === "fulfilled" ? settled[2].value : [];
  const authors = settled[3].status === "fulfilled" ? settled[3].value : [];
  const pages = settled[4].status === "fulfilled" ? settled[4].value : [];

  return { services, blog, portfolio, authors, pages };
}
