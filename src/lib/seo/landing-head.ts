import { SITE_NAME } from "@/lib/site-config";
import type { LandingPageContent } from "@/lib/seo/landing-pages";
import { stripHtml } from "@/lib/seo/blog-utils";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/locale";
import { stripLocalePrefix, withLocalePrefix } from "@/lib/i18n/locale-path";
import { localizeLanding } from "@/lib/i18n/localize-landing";
import {
  absoluteUrl,
  breadcrumbSchema,
  buildPageHead,
  jsonLdScript,
  OG_IMAGE_BY_TYPE,
  SEO_AREAS_SERVED,
} from "@/lib/seo";

function landingOgImageForSlug(slug: string): string {
  if (
    /riyadh|jeddah|dammam|khobar|qassim|buraidah|dubai|abu-dhabi|sharjah|saudi-arabia/i.test(
      slug,
    )
  ) {
    return OG_IMAGE_BY_TYPE.city;
  }
  return OG_IMAGE_BY_TYPE.service;
}

/** Head + JSON-LD for SEO landings — lives with seo-overlays, not the home critical path. */
export function buildLandingPageHead(page: LandingPageContent, locale: Locale = DEFAULT_LOCALE) {
  const localized = localizeLanding(page, locale);
  const areaServed = localized.areaServed?.length ? localized.areaServed : [...SEO_AREAS_SERVED];
  const path = withLocalePrefix(locale, localized.path);
  const scripts: Array<{ type: string; children: string }> = [
    jsonLdScript(
      breadcrumbSchema(
        localized.breadcrumbs.map((crumb) => ({
          ...crumb,
          path: withLocalePrefix(locale, stripLocalePrefix(crumb.path)),
        })),
      ),
    ),
    jsonLdScript({
      "@context": "https://schema.org",
      "@type": "Service",
      name: localized.title,
      description: localized.metaDescription,
      url: absoluteUrl(path),
      provider: {
        "@type": "Organization",
        name: SITE_NAME,
        url: absoluteUrl(withLocalePrefix(locale, "/")),
      },
      areaServed,
      inLanguage: locale === "en" ? "en" : "ar-SA",
    }),
  ];
  if (localized.faqs.length) {
    scripts.push(
      jsonLdScript({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: localized.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: stripHtml(faq.answer) },
        })),
      }),
    );
  }
  if (localized.process.length >= 2) {
    scripts.push(
      jsonLdScript({
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: localized.h1,
        description: localized.metaDescription,
        step: localized.process.map((step, index) => ({
          "@type": "HowToStep",
          position: index + 1,
          name: step.title,
          text: step.description,
        })),
      }),
    );
  }
  return buildPageHead({
    title: localized.metaTitle,
    description: localized.metaDescription,
    path,
    image: landingOgImageForSlug(localized.slug),
    scripts,
    locale,
  });
}
