/**
 * City × service articles that duplicate an existing city landing.
 * SEO articles for Dammam, Khobar, Jeddah, and Sharjah stay published:
 * those cities have no SEO landing page.
 */
export const CITY_BLOG_LANDING_BY_SLUG: Readonly<Record<string, string>> = {
  "seo-company-riyadh": "/seo-riyadh",
  "seo-company-qassim-buraidah": "/seo-qassim",
  "seo-company-abu-dhabi": "/seo-abu-dhabi",
  "seo-company-dubai": "/seo-dubai",
  "seo-services-dubai": "/seo-dubai",
  "company-seo-dubai": "/seo-dubai",
  "seo-websites-dubai": "/seo-dubai",
  "local-seo-dubai": "/seo-dubai",
  "website-design-company-riyadh": "/web-design-riyadh",
  "website-design-company-dammam": "/web-design-dammam",
  "website-design-company-khobar": "/web-design-khobar",
  "website-design-company-qassim-buraidah": "/web-design-qassim",
  "company-website-design-al-qassim": "/web-design-qassim",
  "company-website-design-jeddah": "/web-design-jeddah",
  "web-design-jeddah": "/web-design-jeddah",
  "company-website-design-dubai": "/web-design-dubai",
  "web-design-dubai": "/web-design-dubai",
  "professional-websites-dubai": "/web-design-dubai",
  "web-development-company-dubai": "/web-design-dubai",
  "service-websites-dubai": "/web-design-dubai",
  "custom-web-development-dubai": "/web-design-dubai",
  "web-design-abu-dhabi": "/web-design-abu-dhabi",
  "web-development-company-abu-dhabi": "/web-design-abu-dhabi",
  "web-design-company-sharjah": "/web-design-sharjah",
  "web-development-company-sharjah": "/web-design-sharjah",
};

export function cityBlogLandingPath(slug: string): string | null {
  return CITY_BLOG_LANDING_BY_SLUG[slug.trim()] ?? null;
}

/** Permanent redirect entries for unprefixed, Arabic, and English blog URLs. */
export function cityBlogPermanentRedirects(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [slug, landing] of Object.entries(CITY_BLOG_LANDING_BY_SLUG)) {
    out[`/blog/${slug}`] = `/ar${landing}`;
    out[`/ar/blog/${slug}`] = `/ar${landing}`;
    out[`/en/blog/${slug}`] = `/en${landing}`;
  }
  return out;
}
