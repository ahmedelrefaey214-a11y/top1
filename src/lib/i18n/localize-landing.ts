import type { Locale } from "@/lib/i18n/locale";
import { ALL_LANDING_EN } from "@/lib/i18n/landing-en";
import type { LandingPageContent } from "@/lib/seo/landing-pages";

/** EN overlays for SEO landings — kept off the marketing critical path (seo-overlays chunk). */
export function localizeLanding<T extends LandingPageContent>(page: T, locale: Locale): T {
  if (locale !== "en") return page;
  const en = ALL_LANDING_EN[page.slug];
  if (!en) return page;
  // City/service landings: no brand suffix — keeps the keyword visible in SERP truncations
  const metaTitle = en.metaTitle ?? en.title;
  const metaDescription = en.metaDescription ?? (en.intro[0]?.slice(0, 160) || page.metaDescription);
  return {
    ...page,
    title: en.title,
    metaTitle,
    metaDescription,
    h1: en.h1,
    tagline: en.tagline,
    intro: en.intro,
    features: en.features,
    process: en.process,
    faqs: en.faqs,
    breadcrumbs: en.breadcrumbs,
    highlights: en.highlights ?? page.highlights,
    featuresTitle: en.featuresTitle ?? page.featuresTitle,
    featuresDesc: en.featuresDesc ?? page.featuresDesc,
    processTitle: en.processTitle ?? page.processTitle,
    processDesc: en.processDesc ?? page.processDesc,
    worksTitle: en.worksTitle ?? page.worksTitle,
    worksDesc: en.worksDesc ?? page.worksDesc,
  };
}
