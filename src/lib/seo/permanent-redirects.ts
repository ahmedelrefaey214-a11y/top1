/**
 * Single source of truth for permanent SEO redirects.
 * Mirrored in vercel.json — keep both in sync (scripts/check-release.mjs verifies).
 * Applied at the Nitro server entry so redirects work even if vercel.json is stripped.
 *
 * Destinations use `/ar/...` (Arabic locale prefix). Legacy unprefixed public URLs
 * are also rewritten to `/ar/...` via `legacyToArabicPath` in server.ts.
 */
import { cityBlogPermanentRedirects } from "@/lib/seo/city-blog-redirects";

export const PERMANENT_REDIRECTS: Readonly<Record<string, string>> = {
  ...cityBlogPermanentRedirects(),
  "/web-design-egypt": "/ar/web-design-saudi-arabia",
  "/egypt": "/ar/web-design-saudi-arabia",
  /** Short URL → Saudi web-design landing */
  "/web-design": "/ar/web-design-saudi-arabia",
  /**
   * Money-page owners (anti-cannibalization):
   * national web design → /web-design-saudi-arabia
   * national SEO → /seo-services
   * CMS /services/* capability pages redirect to those landings.
   */
  "/services/web-design": "/ar/web-design-saudi-arabia",
  "/ar/services/web-design": "/ar/web-design-saudi-arabia",
  "/en/services/web-design": "/en/web-design-saudi-arabia",
  "/services/seo": "/ar/seo-services",
  "/ar/services/seo": "/ar/seo-services",
  "/en/services/seo": "/en/seo-services",
  /** Broken locale stub from legacy /sa */
  "/sa": "/ar/web-design-saudi-arabia",
  "/ar/sa": "/ar/web-design-saudi-arabia",
  "/en/sa": "/en/web-design-saudi-arabia",
  /** Legacy / invented slugs that previously 404'd */
  "/services/web-design-development": "/ar/web-design-saudi-arabia",
  "/services/seo-optimization": "/ar/seo-services",
  "/services/ecommerce-development": "/ar/ecommerce-development",
  "/services/ui-ux-design": "/ar/services/ui-ux",
  /**
   * Dead legacy `/services/web-apps` — no separate product page exists.
   * Same money-page owner as web-design (national web-design landing), not a distinct service.
   */
  "/services/web-apps": "/ar/web-design-saudi-arabia",
  "/ar/services/web-apps": "/ar/web-design-saudi-arabia",
  "/en/services/web-apps": "/en/web-design-saudi-arabia",
  "/services/ecommerce": "/ar/ecommerce-development",
  "/ar/services/ecommerce": "/ar/ecommerce-development",
  "/en/services/ecommerce": "/en/ecommerce-development",
  /** Capability URL is 200 today but sitemap canonical is the money landing. */
  "/ar/services/ecommerce-development": "/ar/ecommerce-development",
  "/en/services/ecommerce-development": "/en/ecommerce-development",
  /** Legacy /sa/{city} must not 301 onto a 404 `/ar/sa/{city}`. */
  "/sa/riyadh": "/ar/web-design-riyadh",
  "/ar/sa/riyadh": "/ar/web-design-riyadh",
  "/en/sa/riyadh": "/en/web-design-riyadh",
  "/sa/jeddah": "/ar/web-design-jeddah",
  "/ar/sa/jeddah": "/ar/web-design-jeddah",
  "/en/sa/jeddah": "/en/web-design-jeddah",
  "/sa/dammam": "/ar/web-design-dammam",
  "/ar/sa/dammam": "/ar/web-design-dammam",
  "/en/sa/dammam": "/en/web-design-dammam",
  "/sa/khobar": "/ar/web-design-khobar",
  "/ar/sa/khobar": "/ar/web-design-khobar",
  "/en/sa/khobar": "/en/web-design-khobar",
  "/sa/qassim": "/ar/web-design-qassim",
  "/ar/sa/qassim": "/ar/web-design-qassim",
  "/en/sa/qassim": "/en/web-design-qassim",
  "/sa/buraidah": "/ar/web-design-buraidah",
  "/ar/sa/buraidah": "/ar/web-design-buraidah",
  "/en/sa/buraidah": "/en/web-design-buraidah",
  "/sa/dubai": "/ar/web-design-dubai",
  "/ar/sa/dubai": "/ar/web-design-dubai",
  "/en/sa/dubai": "/en/web-design-dubai",
  "/sa/abu-dhabi": "/ar/web-design-abu-dhabi",
  "/ar/sa/abu-dhabi": "/ar/web-design-abu-dhabi",
  "/en/sa/abu-dhabi": "/en/web-design-abu-dhabi",
  "/sa/sharjah": "/ar/web-design-sharjah",
  "/ar/sa/sharjah": "/ar/web-design-sharjah",
  "/en/sa/sharjah": "/en/web-design-sharjah",
  "/saudi-web-design": "/ar/web-design-saudi-arabia",
  "/saudi-seo-services": "/ar/seo-services",
  /** Legacy Riyadh URL → dedicated Riyadh landing (not national) */
  "/riyadh-web-development": "/ar/web-design-riyadh",
  "/case-studies": "/ar/portfolio",
  /** Vercel wildcard mirror — server.ts still matches exact paths only. */
  "/case-studies/:path*": "/ar/portfolio",
  /** Removed cookies policy page — keep old URLs from indexing as soft 404 */
  "/cookies": "/ar/privacy",
  /** Removed public pricing page — quotes via contact */
  "/pricing": "/ar/contact",
  /** GSC typos / source-file leaks — only real sitemap is /sitemap.xml */
  "/sitemap.xm": "/sitemap.xml",
  "/sitemap[.]xml.ts": "/sitemap.xml",
  "/ar/sitemap.xm": "/sitemap.xml",
  "/en/sitemap.xm": "/sitemap.xml",
  "/ar/sitemap[.]xml.ts": "/sitemap.xml",
  "/en/sitemap[.]xml.ts": "/sitemap.xml",
};
