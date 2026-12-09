/**
 * Path-only list for sitemap / ISR purge — must stay free of landing copy
 * so client app-shell never pulls the seo-overlays payload.
 * Keep in sync with `SEO_LANDING_PAGES` paths in landing-pages.ts.
 */
export const SEO_LANDING_PATHS = [
  "/web-design-saudi-arabia",
  "/web-design-riyadh",
  "/web-design-qassim",
  "/web-design-buraidah",
  "/seo-services",
  "/seo-riyadh",
  "/seo-qassim",
  "/seo-buraidah",
  "/ecommerce-development",
  "/digital-marketing",
  "/web-design-dubai",
  "/web-design-abu-dhabi",
  "/seo-dubai",
  "/web-design-jeddah",
  "/web-design-dammam",
  "/web-design-khobar",
  "/web-design-sharjah",
  "/seo-abu-dhabi",
] as const;
