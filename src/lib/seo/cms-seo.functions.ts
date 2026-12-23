import { createServerFn } from "@tanstack/react-start";
import type {
  Author,
  BlogPost,
  CmsPage,
  FaqItem,
  PortfolioItem,
  Service,
  WithId,
} from "@/types/cms";

/**
 * SEO CMS loaders as server functions.
 * Route loaders are isomorphic — Firestore must never be imported into client bundles.
 */

export const loadPublishedPageSeoFn = createServerFn({ method: "GET", strict: false })
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }): Promise<WithId<CmsPage> | null> => {
    const { loadPublishedPageSeo } = await import("@/lib/seo/cms-page-seo");
    return loadPublishedPageSeo(data.slug);
  });

export type HomeHeroSettings = {
  heroImageUrl: string;
  heroImageAlt: string;
  heroImageUrlEn: string;
  heroImageAltEn: string;
};

/** Home hero image from site settings — SSR so the slot does not pop in after client fetch (CLS). */
export const loadHomeHeroSettingsFn = createServerFn({ method: "GET", strict: false }).handler(
  async (): Promise<HomeHeroSettings> => {
    try {
      const { getSiteSettings } = await import("@/lib/cms/content-service");
      const { sanitizePublicImageUrl } = await import("@/lib/security/image-url");
      const settings = await getSiteSettings();
      return {
        heroImageUrl: sanitizePublicImageUrl(settings?.heroImageUrl),
        heroImageAlt: settings?.heroImageAlt?.trim() || "",
        heroImageUrlEn: sanitizePublicImageUrl(settings?.heroImageUrlEn),
        heroImageAltEn: settings?.heroImageAltEn?.trim() || "",
      };
    } catch {
      return { heroImageUrl: "", heroImageAlt: "", heroImageUrlEn: "", heroImageAltEn: "" };
    }
  },
);

export type HomeBundleSsr = Awaited<
  ReturnType<typeof import("@/lib/seo/static-page-loaders").loadHomeBundleForSsr>
>;

/** Homepage CMS sections for SSR; `null` keeps the page on its client fetch path. */
export const loadHomeBundleFn = createServerFn({ method: "GET", strict: false }).handler(
  async (): Promise<HomeBundleSsr | null> => {
    try {
      const { loadHomeBundleForSsr } = await import("@/lib/seo/static-page-loaders");
      return await loadHomeBundleForSsr();
    } catch {
      return null;
    }
  },
);

export const loadServicesRouteSeoFn = createServerFn({ method: "GET", strict: false }).handler(
  async (): Promise<{
    cms: WithId<CmsPage> | null;
    services: WithId<Service>[];
    faqs: WithId<FaqItem>[];
  }> => {
    const { loadServicesRouteSeo } = await import("@/lib/seo/static-page-loaders");
    return loadServicesRouteSeo();
  },
);

export const loadPortfolioRouteSeoFn = createServerFn({ method: "GET", strict: false }).handler(
  async (): Promise<{
    cms: WithId<CmsPage> | null;
    portfolio: WithId<PortfolioItem>[];
  }> => {
    const { loadPortfolioRouteSeo } = await import("@/lib/seo/static-page-loaders");
    return loadPortfolioRouteSeo();
  },
);

/** Published posts for city landing article links. Bodies stay off the landing payload. */
export const loadCityArticlePostsFn = createServerFn({ method: "GET", strict: false }).handler(
  async (): Promise<WithId<BlogPost>[]> => {
    const { getBlogPosts } = await import("@/lib/cms/content-service");
    const { slimBlogPostForListing } = await import("@/lib/seo/static-page-loaders");
    const posts = await getBlogPosts();
    return posts.map(slimBlogPostForListing);
  },
);

export const loadBlogRouteSeoFn = createServerFn({ method: "GET", strict: false }).handler(
  async (): Promise<{
    cms: WithId<CmsPage> | null;
    posts: WithId<BlogPost>[];
  }> => {
    const { loadBlogRouteSeo } = await import("@/lib/seo/static-page-loaders");
    return loadBlogRouteSeo();
  },
);

export const loadContactRouteSeoFn = createServerFn({ method: "GET", strict: false }).handler(
  async (): Promise<{
    cms: WithId<CmsPage> | null;
    faqs: WithId<FaqItem>[];
  }> => {
    const { loadContactRouteSeo } = await import("@/lib/seo/static-page-loaders");
    return loadContactRouteSeo();
  },
);

export const loadServiceForSeoFn = createServerFn({ method: "GET", strict: false })
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }): Promise<WithId<Service> | null> => {
    const { loadServiceForSeo } = await import("@/lib/seo/cms-loaders");
    return loadServiceForSeo(data.slug);
  });

export const loadBlogPostForSeoFn = createServerFn({ method: "GET", strict: false })
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }): Promise<WithId<BlogPost> | null> => {
    const { loadBlogPostForSeo } = await import("@/lib/seo/cms-loaders");
    return loadBlogPostForSeo(data.slug);
  });

export const loadBlogPostRouteForSeoFn = createServerFn({ method: "GET", strict: false })
  .validator((data: { slug: string }) => data)
  .handler(
    async ({
      data,
    }): Promise<{ post: WithId<BlogPost> | null; related: WithId<BlogPost>[] }> => {
      const { loadBlogPostRouteForSeo } = await import("@/lib/seo/cms-loaders");
      return loadBlogPostRouteForSeo(data.slug);
    },
  );

export const loadPortfolioItemForSeoFn = createServerFn({ method: "GET", strict: false })
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }): Promise<WithId<PortfolioItem> | null> => {
    const { loadPortfolioItemForSeo } = await import("@/lib/seo/cms-loaders");
    return loadPortfolioItemForSeo(data.slug);
  });

export const loadAuthorForSeoFn = createServerFn({ method: "GET", strict: false })
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }): Promise<WithId<Author> | null> => {
    const { getAuthorBySlug } = await import("@/lib/cms/content-service");
    return getAuthorBySlug(data.slug);
  });

export const loadSitemapEntriesFn = createServerFn({ method: "GET", strict: false }).handler(
  async (): Promise<{
    services: WithId<Service>[];
    blog: WithId<BlogPost>[];
    portfolio: WithId<PortfolioItem>[];
    authors: WithId<Author>[];
    pages: WithId<CmsPage>[];
  }> => {
    const { loadSitemapEntries } = await import("@/lib/seo/cms-loaders");
    return loadSitemapEntries();
  },
);
