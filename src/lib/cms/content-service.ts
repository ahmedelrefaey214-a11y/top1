import { collection, doc, getDoc, getDocs, query, where, limit } from "firebase/firestore";
import {
  getDb,
  COLLECTIONS,
  getReadTimeoutMs,
  withFirestoreTimeout,
} from "@/lib/firebase/firestore";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import type {
  Author,
  BlogPost,
  CmsPage,
  FaqItem,
  PortfolioItem,
  Service,
  SiteSettings,
  SiteStat,
  Testimonial,
  WithId,
} from "@/types/cms";
import { normalizePublicSiteSettings } from "@/lib/cms/normalize-settings";
import { normalizeBlogCategory } from "@/lib/cms/blog-categories";
import { enrichPortfolioItem } from "@/lib/cms/portfolio-enrichment";
import { sanitizePublicFaqs } from "@/lib/cms/public-faq";
import { sanitizeCmsHtml } from "@/lib/server/sanitize-cms-html";
import { sanitizePublicImageUrl } from "@/lib/security/image-url";
import { resolveServiceImageUrl } from "@/lib/site-images";

const READ_MS = getReadTimeoutMs();

function mapDoc<T>(snap: { id: string; data: () => unknown }): WithId<T> {
  return { id: snap.id, ...(snap.data() as T) };
}

function sortByField<T>(items: WithId<T>[], field: string, direction: "asc" | "desc" = "asc") {
  const dir = direction === "asc" ? 1 : -1;
  return [...items].sort((a, b) => {
    const av = (a as unknown as Record<string, unknown>)[field];
    const bv = (b as unknown as Record<string, unknown>)[field];
    if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
    if (typeof av === "string" && typeof bv === "string") return av.localeCompare(bv) * dir;
    return 0;
  });
}

function isPublicCmsItem(item: Record<string, unknown>): boolean {
  const status = item.status;
  return status === undefined || status === null || status === "published";
}

async function getPublished<T>(
  collectionName: string,
  orderField = "order",
  max?: number,
): Promise<WithId<T>[]> {
  try {
    const q = query(collection(getDb(), collectionName), where("status", "==", "published"));
    const snap = await withFirestoreTimeout(getDocs(q), READ_MS);
    if (snap.docs.length > 0) {
      let items = snap.docs.map((d) => mapDoc<T>(d));
      items = sortByField(items, orderField, "asc");
      if (max) items = items.slice(0, max);
      return items;
    }
  } catch (err) {
    // Do not chain a second timed-out scan — that doubled homepage TTFB when Firestore is down.
    console.error(`[cms] published query failed for ${collectionName}:`, err);
    return [];
  }

  // مستندات قديمة بدون حقل status (only when the published query succeeded but was empty)
  try {
    const snap = await withFirestoreTimeout(getDocs(collection(getDb(), collectionName)), READ_MS);
    let items = snap.docs
      .map((d) => mapDoc<T>(d))
      .filter((item) => isPublicCmsItem(item as unknown as Record<string, unknown>));
    items = sortByField(items, orderField, "asc");
    if (max) items = items.slice(0, max);
    return items;
  } catch (err) {
    console.error(`[cms] legacy list failed for ${collectionName}:`, err);
    return [];
  }
}

async function safeList<T>(
  fetcher: () => Promise<WithId<T>[]>,
  label?: string,
): Promise<WithId<T>[]> {
  if (!isFirebaseConfigured()) return [];
  try {
    return await fetcher();
  } catch (err) {
    console.error(`[cms] safeList failed${label ? ` (${label})` : ""}:`, err);
    return [];
  }
}

export async function getSiteSettings(): Promise<SiteSettings | null> {
  if (!isFirebaseConfigured()) return null;
  try {
    const snap = await withFirestoreTimeout(
      getDoc(doc(getDb(), COLLECTIONS.siteSettings, "global")),
      READ_MS,
    );
    if (!snap.exists()) return null;
    return normalizePublicSiteSettings(snap.data() as SiteSettings);
  } catch {
    return null;
  }
}

function sanitizePageSeoImages(page: WithId<CmsPage>): WithId<CmsPage> {
  return {
    ...page,
    ogImage: sanitizePublicImageUrl(page.ogImage) || undefined,
  };
}

export async function getPublishedPages(): Promise<WithId<CmsPage>[]> {
  if (!isFirebaseConfigured()) return [];
  try {
    return await getPublished<CmsPage>(COLLECTIONS.pages, "updatedAt");
  } catch {
    return [];
  }
}

export async function getPageBySlug(slug: string): Promise<WithId<CmsPage> | null> {
  if (!isFirebaseConfigured()) return null;
  try {
    const q = query(
      collection(getDb(), COLLECTIONS.pages),
      where("slug", "==", slug),
      where("status", "==", "published"),
      limit(1),
    );
    const snap = await withFirestoreTimeout(getDocs(q), READ_MS);
    if (snap.empty) return null;
    return sanitizePageSeoImages(mapDoc<CmsPage>(snap.docs[0]!));
  } catch {
    return null;
  }
}

export async function getPageById(id: string): Promise<WithId<CmsPage> | null> {
  if (!isFirebaseConfigured()) return null;
  try {
    const snap = await withFirestoreTimeout(getDoc(doc(getDb(), COLLECTIONS.pages, id)), READ_MS);
    if (!snap.exists()) return null;
    const page = mapDoc<CmsPage>(snap);
    return isPublicCmsItem(page as unknown as Record<string, unknown>)
      ? sanitizePageSeoImages(page)
      : null;
  } catch {
    return null;
  }
}

function sanitizeServicePublic(service: WithId<Service>): WithId<Service> {
  const brandImage = resolveServiceImageUrl(service.slug, service.imageUrl);
  const withImages: WithId<Service> = {
    ...service,
    imageUrl: brandImage || sanitizePublicImageUrl(service.imageUrl) || undefined,
    imageUrlEn: brandImage || sanitizePublicImageUrl(service.imageUrlEn) || undefined,
    ogImage: sanitizePublicImageUrl(service.ogImage) || brandImage || undefined,
  };
  const hasHtml = (value?: string) => !!value && /<[a-z][\s\S]*>/i.test(value);
  return {
    ...withImages,
    description: hasHtml(withImages.description)
      ? sanitizeCmsHtml(withImages.description)
      : withImages.description,
    descriptionEn: hasHtml(withImages.descriptionEn)
      ? sanitizeCmsHtml(withImages.descriptionEn!)
      : withImages.descriptionEn,
  };
}

export async function getServices(): Promise<WithId<Service>[]> {
  const items = await safeList(() => getPublished<Service>(COLLECTIONS.services), "services");
  return items.map(sanitizeServicePublic);
}

/**
 * Published services, throwing when the CMS is not configured or unreachable — lets callers
 * tell "CMS unavailable" apart from "confirmed not published".
 */
export async function getServicesStrict(): Promise<WithId<Service>[]> {
  if (!isFirebaseConfigured()) throw new Error("[cms] Firebase not configured");
  const items = await getPublished<Service>(COLLECTIONS.services);
  return items.map(sanitizeServicePublic);
}

export async function getServiceBySlug(slug: string): Promise<WithId<Service> | null> {
  if (!isFirebaseConfigured()) return null;
  try {
    const q = query(
      collection(getDb(), COLLECTIONS.services),
      where("slug", "==", slug),
      where("status", "==", "published"),
      limit(1),
    );
    const snap = await withFirestoreTimeout(getDocs(q), READ_MS);
    if (!snap.empty) return sanitizeServicePublic(mapDoc<Service>(snap.docs[0]!));
  } catch {
    // empty
  }
  return null;
}

function sanitizePortfolioPublic(item: WithId<PortfolioItem>): WithId<PortfolioItem> {
  return enrichPortfolioItem({
    ...item,
    imageUrl: sanitizePublicImageUrl(item.imageUrl),
    ogImage: sanitizePublicImageUrl(item.ogImage) || undefined,
  });
}

function gulfTestimonialRank(city?: string): number {
  const c = (city || "").trim();
  if (/دبي|أبوظبي|الرياض|جدة|الدمام|القصيم|الشارقة|Dubai|Riyadh|Jeddah|Abu\s*Dhabi/i.test(c)) {
    return 0;
  }
  if (/القاهرة|المنصورة|مصر|Cairo|Mansoura|Egypt/i.test(c)) return 2;
  return 1;
}

function sanitizeTestimonialPublic(item: WithId<Testimonial>): WithId<Testimonial> {
  const company = (item.company || "").toLowerCase();
  const isVee = item.id === "t-vee" || company === "vee";
  if (isVee && /القاهرة|cairo/i.test(item.city || "")) {
    return { ...item, city: "الرياض" };
  }
  return item;
}

export async function getPortfolio(): Promise<WithId<PortfolioItem>[]> {
  const items = await safeList(
    () => getPublished<PortfolioItem>(COLLECTIONS.portfolio),
    "portfolio",
  );
  return items.map(sanitizePortfolioPublic);
}

function normalizePortfolioItem(docId: string, item: PortfolioItem): WithId<PortfolioItem> {
  const slug = item.slug?.trim() || docId;
  return sanitizePortfolioPublic({ ...item, id: docId, slug });
}

export async function getPortfolioItemBySlug(slug: string): Promise<WithId<PortfolioItem> | null> {
  const normalized = normalizeBlogSlugParam(slug);
  if (!normalized || !isFirebaseConfigured()) return null;

  try {
    const snap = await withFirestoreTimeout(
      getDoc(doc(getDb(), COLLECTIONS.portfolio, normalized)),
      READ_MS,
    );
    if (snap.exists()) {
      const item = normalizePortfolioItem(snap.id, mapDoc<PortfolioItem>(snap));
      if (isPublicCmsItem(item as unknown as Record<string, unknown>)) return item;
    }
  } catch {
    // continue to list lookup
  }

  try {
    const items = await getPortfolio();
    return (
      items.find(
        (p) =>
          p.slug?.toLowerCase() === normalized ||
          p.id.toLowerCase() === normalized ||
          (p.slug && encodeURIComponent(p.slug).toLowerCase() === slug.toLowerCase()),
      ) ?? null
    );
  } catch {
    return null;
  }
}

function normalizeBlogPost(docId: string, post: BlogPost): WithId<BlogPost> {
  const slug = (post.slug?.trim() || docId).toLowerCase();
  const content = post.content ? sanitizeCmsHtml(post.content) : post.content;
  const contentEn = post.contentEn ? sanitizeCmsHtml(post.contentEn) : post.contentEn;
  return {
    ...post,
    id: docId,
    slug,
    content,
    contentEn,
    category: normalizeBlogCategory(post.category),
    featuredImage: sanitizePublicImageUrl(post.featuredImage) || undefined,
    ogImage: sanitizePublicImageUrl(post.ogImage) || undefined,
    authorAvatar: sanitizePublicImageUrl(post.authorAvatar) || undefined,
  };
}

function sanitizeFaqItem(item: WithId<FaqItem>): WithId<FaqItem> {
  return {
    ...item,
    answer: item.answer ? sanitizeCmsHtml(item.answer) : item.answer,
  };
}

function normalizeBlogSlugParam(slug: string): string {
  try {
    return decodeURIComponent(slug).trim().toLowerCase();
  } catch {
    return slug.trim().toLowerCase();
  }
}

export async function getBlogPosts(max?: number): Promise<WithId<BlogPost>[]> {
  return safeList(() => fetchPublishedBlogPosts(max), "blog");
}

/** Like `getBlogPosts`, but throws when the CMS is not configured or unreachable. */
export async function getBlogPostsStrict(): Promise<WithId<BlogPost>[]> {
  if (!isFirebaseConfigured()) throw new Error("[cms] Firebase not configured");
  return fetchPublishedBlogPosts();
}

async function fetchPublishedBlogPosts(max?: number): Promise<WithId<BlogPost>[]> {
  try {
    const q = query(
      collection(getDb(), COLLECTIONS.blogPosts),
      where("status", "==", "published"),
    );
    const snap = await withFirestoreTimeout(getDocs(q), READ_MS);
    if (snap.docs.length > 0) {
      let items = snap.docs.map((d) => normalizeBlogPost(d.id, mapDoc<BlogPost>(d)));
      items = sortByField(items, "publishedAt", "desc");
      if (max) items = items.slice(0, max);
      return items;
    }
  } catch (err) {
    // Avoid a second timed-out scan when Firestore is unreachable (was doubling home TTFB).
    console.error("[cms] blog published query failed:", err);
    return [];
  }

  try {
    const snap = await withFirestoreTimeout(
      getDocs(collection(getDb(), COLLECTIONS.blogPosts)),
      READ_MS,
    );
    let items = snap.docs
      .map((d) => normalizeBlogPost(d.id, mapDoc<BlogPost>(d)))
      .filter((item) => isPublicCmsItem(item as unknown as Record<string, unknown>));
    items = sortByField(items, "publishedAt", "desc");
    if (max) items = items.slice(0, max);
    return items;
  } catch (err) {
    console.error("[cms] blog legacy list failed:", err);
    return [];
  }
}

export async function getBlogPostBySlug(slug: string): Promise<WithId<BlogPost> | null> {
  const normalized = normalizeBlogSlugParam(slug);
  if (!normalized || !isFirebaseConfigured()) return null;

  try {
    const snap = await withFirestoreTimeout(
      getDoc(doc(getDb(), COLLECTIONS.blogPosts, normalized)),
      READ_MS,
    );
    if (snap.exists()) {
      const post = normalizeBlogPost(snap.id, mapDoc<BlogPost>(snap));
      if (isPublicCmsItem(post as unknown as Record<string, unknown>)) return post;
    }
  } catch {
    // continue to list lookup
  }

  try {
    const posts = await getBlogPosts();
    return (
      posts.find(
        (p) =>
          p.slug?.toLowerCase() === normalized ||
          p.id.toLowerCase() === normalized ||
          (p.slug && encodeURIComponent(p.slug).toLowerCase() === slug.toLowerCase()),
      ) ?? null
    );
  } catch {
    return null;
  }
}

export async function getTrendingPosts(max = 3): Promise<WithId<BlogPost>[]> {
  const posts = await getBlogPosts();
  return posts.filter((p) => p.trending).slice(0, max);
}

export async function getTestimonials(): Promise<WithId<Testimonial>[]> {
  const items = await safeList(() => getPublished<Testimonial>(COLLECTIONS.testimonials));
  return items
    .map(sanitizeTestimonialPublic)
    .sort(
      (a, b) =>
        gulfTestimonialRank(a.city) - gulfTestimonialRank(b.city) ||
        (a.order ?? 0) - (b.order ?? 0),
    );
}

export async function getFaqs(): Promise<WithId<FaqItem>[]> {
  const items = await safeList(() => getPublished<FaqItem>(COLLECTIONS.faqs));
  return sanitizePublicFaqs(items.map(sanitizeFaqItem));
}

export async function getSiteStats(): Promise<WithId<SiteStat>[]> {
  const { FALLBACK_SITE_STATS } = await import("@/lib/cms/fallback-data");
  const items = await safeList(() => getPublished<SiteStat>(COLLECTIONS.siteStats));
  if (items.length > 0) return items;
  return FALLBACK_SITE_STATS.map((s) => ({ ...s }));
}

export async function getAuthors(): Promise<WithId<Author>[]> {
  const { FALLBACK_AUTHORS } = await import("@/lib/cms/fallback-data");
  const items = await safeList(() => getPublished<Author>(COLLECTIONS.authors));
  if (items.length > 0) return items;
  return FALLBACK_AUTHORS.map((a) => ({ ...a }));
}

export async function getAuthorBySlug(slug: string): Promise<WithId<Author> | null> {
  const normalized = normalizeBlogSlugParam(slug);
  if (!normalized) return null;

  if (isFirebaseConfigured()) {
    try {
      const snap = await withFirestoreTimeout(
        getDoc(doc(getDb(), COLLECTIONS.authors, normalized)),
        READ_MS,
      );
      if (snap.exists()) {
        const author = mapDoc<Author>(snap);
        if (isPublicCmsItem(author as unknown as Record<string, unknown>)) return author;
      }
    } catch {
      // fall through
    }
  }

  const authors = await getAuthors();
  return (
    authors.find(
      (a) =>
        a.slug === normalized ||
        a.id === normalized ||
        (a.slug && encodeURIComponent(a.slug) === slug),
    ) ?? null
  );
}
