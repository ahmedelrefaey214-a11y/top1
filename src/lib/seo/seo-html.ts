import { hreflangPair } from "@/lib/i18n/locale-path";
import { absolutePublicUrl } from "@/lib/seo/public-url";

/** HTML attribute must be lowercase `hreflang` so auditors and crawlers match the spec. */
export function lowercaseHreflangAttributes(html: string): string {
  return html.replace(/\bhrefLang=/g, "hreflang=");
}

function hreflangTagsForPath(pathname: string): string {
  const pair = hreflangPair(pathname);
  return [
    `<link rel="alternate" hreflang="ar" href="${absolutePublicUrl(pair.ar)}"/>`,
    `<link rel="alternate" hreflang="en" href="${absolutePublicUrl(pair.en)}"/>`,
    `<link rel="alternate" hreflang="x-default" href="${absolutePublicUrl(pair.xDefault)}"/>`,
  ].join("");
}

/** Inject reciprocal hreflang when a 200 HTML page shipped without the three tags. */
export function ensureHreflangTags(html: string, pathname: string): string {
  if (/rel=["']alternate["'][^>]*hreflang=/i.test(html) || /hreflang=/i.test(html)) {
    return html;
  }
  if (/name=["']robots["'][^>]*noindex/i.test(html)) return html;
  if (!html.includes("</head>")) return html;
  return html.replace("</head>", `${hreflangTagsForPath(pathname)}</head>`);
}

export function normalizeSeoHtml(html: string, pathname: string): string {
  return ensureHreflangTags(lowercaseHreflangAttributes(html), pathname);
}
