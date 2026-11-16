import {
  getAuthors,
  getBlogPosts,
  getFaqs,
  getPortfolio,
  getServices,
  getSiteSettings,
  getSiteStats,
  getTestimonials,
} from "@/lib/cms/content-service";
import { loadPublishedPageSeo } from "@/lib/seo/cms-page-seo";
import type { BlogPost, CmsPage, Service, WithId } from "@/types/cms";

/** Listing SEO loaders only need meta fields — drop heavy page sections. */
function slimCmsPage(cms: WithId<CmsPage> | null): WithId<CmsPage> | null {
  if (!cms) return null;
  const { sections: _sections, ...rest } = cms;
  return { ...rest, sections: [] };
}

/** Blog cards and listing schema never need article bodies — keep them out of SSR dehydration. */
export function slimBlogPostForListing(post: WithId<BlogPost>): WithId<BlogPost> {
  const {
    contentEn: _contentEn,
    faqSchema: _faqSchema,
    imagePrompt: _imagePrompt,
    keywords: _keywords,
    ...rest
  } = post;
  return { ...rest, content: "" };
}

export async function loadServicesRouteSeo() {
  const [cms, services, faqs] = await Promise.all([
    loadPublishedPageSeo("services"),
    getServices(),
    getFaqs(),
  ]);
  return { cms: slimCmsPage(cms), services, faqs };
}

export async function loadPortfolioRouteSeo() {
  const [cms, portfolio] = await Promise.all([loadPublishedPageSeo("portfolio"), getPortfolio()]);
  return { cms: slimCmsPage(cms), portfolio };
}

export async function loadBlogRouteSeo() {
  const [cms, posts] = await Promise.all([loadPublishedPageSeo("blog"), getBlogPosts()]);
  return { cms: slimCmsPage(cms), posts: posts.map(slimBlogPostForListing) };
}

/** Service cards only render title/summary/image — drop long HTML and process fields. */
function slimServiceForCard(service: WithId<Service>): WithId<Service> {
  const {
    descriptionEn: _descriptionEn,
    process: _process,
    processEn: _processEn,
    deliverables: _deliverables,
    deliverablesEn: _deliverablesEn,
    ...rest
  } = service;
  return { ...rest, description: "" };
}

/**
 * Same data as `/api/cms/home` (blogMax 3), trimmed for the homepage cards so the home
 * sections render in SSR HTML instead of only after the client bundle fetches.
 */
export async function loadHomeBundleForSsr() {
  const [settings, services, portfolio, stats, testimonials, faqs, blog, authors] =
    await Promise.all([
      getSiteSettings(),
      getServices(),
      getPortfolio(),
      getSiteStats(),
      getTestimonials(),
      getFaqs(),
      getBlogPosts(3),
      getAuthors(),
    ]);
  const { alignStatsWithPortfolio } = await import("@/lib/cms/stats-utils");
  return {
    settings,
    services: services.map(slimServiceForCard),
    portfolio,
    stats: alignStatsWithPortfolio(stats, portfolio),
    testimonials,
    faqs,
    blog: blog.map(slimBlogPostForListing),
    authors,
  };
}

export async function loadContactRouteSeo() {
  const [cms, faqs] = await Promise.all([loadPublishedPageSeo("contact"), getFaqs()]);
  return { cms: slimCmsPage(cms), faqs };
}
