import type { BlogPost } from "@/types/cms";
import type { InternalLink } from "@/lib/seo/internal-links";

/**
 * City × service money pages — blogs that target the same SERP should become
 * supporting content (no city-primary title) and link here.
 */
const CITY_MONEY_PAGES: Array<{
  slugToken: string;
  cityNames: string[];
  webDesign?: { href: string; label: string };
  seo?: { href: string; label: string };
  ecommerce?: { href: string; label: string };
  marketing?: { href: string; label: string };
}> = [
  {
    slugToken: "riyadh",
    cityNames: ["الرياض", "رياض", "Riyadh", "riyadh"],
    webDesign: { href: "/web-design-riyadh", label: "تصميم مواقع في الرياض" },
    seo: { href: "/seo-riyadh", label: "خدمات SEO في الرياض" },
    ecommerce: { href: "/ecommerce-development", label: "تصميم متاجر إلكترونية" },
    marketing: { href: "/digital-marketing", label: "تسويق رقمي" },
  },
  {
    slugToken: "jeddah",
    cityNames: ["جدة", "جده", "Jeddah", "jeddah"],
    webDesign: { href: "/web-design-jeddah", label: "تصميم مواقع في جدة" },
    ecommerce: { href: "/ecommerce-development", label: "تصميم متاجر إلكترونية" },
    marketing: { href: "/digital-marketing", label: "تسويق رقمي" },
  },
  {
    slugToken: "dammam",
    cityNames: ["الدمام", "دمام", "Dammam", "dammam"],
    webDesign: { href: "/web-design-dammam", label: "تصميم مواقع في الدمام" },
    ecommerce: { href: "/ecommerce-development", label: "تصميم متاجر إلكترونية" },
  },
  {
    slugToken: "khobar",
    cityNames: ["الخبر", "خبر", "Khobar", "khobar"],
    webDesign: { href: "/web-design-khobar", label: "تصميم مواقع في الخبر" },
  },
  {
    slugToken: "qassim",
    // Articles often pair Qassim + Buraidah — strip both on qassim money-page competitors.
    cityNames: [
      "القصيم",
      "قصيم",
      "Qassim",
      "qassim",
      "al-qassim",
      "al_qassim",
      "بريدة",
      "بريده",
      "Buraidah",
      "buraidah",
      "buraydah",
    ],
    webDesign: { href: "/web-design-qassim", label: "تصميم مواقع في القصيم" },
    seo: { href: "/seo-qassim", label: "خدمات SEO في القصيم" },
    ecommerce: { href: "/ecommerce-development", label: "تصميم متاجر إلكترونية" },
    marketing: { href: "/digital-marketing", label: "تسويق رقمي" },
  },
  {
    slugToken: "buraidah",
    cityNames: [
      "بريدة",
      "بريده",
      "Buraidah",
      "buraidah",
      "buraydah",
      "القصيم",
      "قصيم",
      "Qassim",
      "qassim",
    ],
    webDesign: { href: "/web-design-buraidah", label: "تصميم مواقع في بريدة" },
    seo: { href: "/seo-buraidah", label: "خدمات SEO في بريدة" },
  },
  {
    slugToken: "dubai",
    cityNames: ["دبي", "Dubai", "dubai"],
    webDesign: { href: "/web-design-dubai", label: "تصميم مواقع في دبي" },
    seo: { href: "/seo-dubai", label: "خدمات SEO في دبي" },
    ecommerce: { href: "/ecommerce-development", label: "تصميم متاجر إلكترونية" },
    marketing: { href: "/digital-marketing", label: "تسويق رقمي" },
  },
  {
    slugToken: "abu-dhabi",
    cityNames: ["أبوظبي", "ابوظبي", "Abu Dhabi", "abu-dhabi", "abudhabi"],
    webDesign: { href: "/web-design-abu-dhabi", label: "تصميم مواقع في أبوظبي" },
    seo: { href: "/seo-abu-dhabi", label: "خدمات SEO في أبوظبي" },
  },
  {
    slugToken: "sharjah",
    cityNames: ["الشارقة", "شارقة", "Sharjah", "sharjah"],
    webDesign: { href: "/web-design-sharjah", label: "تصميم مواقع في الشارقة" },
    ecommerce: { href: "/ecommerce-development", label: "تصميم متاجر إلكترونية" },
  },
];

function slugHasCityToken(slug: string, token: string): boolean {
  return new RegExp(`(?:^|[-_])${token}(?:$|[-_])`, "i").test(slug);
}

function detectServiceBucket(slug: string, title: string): "seo" | "ecommerce" | "marketing" | "webDesign" {
  const hay = `${slug} ${title}`.toLowerCase();
  if (/\bseo\b|تحسين محركات|ظهور google|geo\b/.test(hay)) return "seo";
  if (/ecommerce|e-commerce|متجر|تجارة/.test(hay)) return "ecommerce";
  if (/marketing|advertising|إعلان|تسويق/.test(hay)) return "marketing";
  return "webDesign";
}

/** Money page for a city-targeting blog slug, if one exists. */
export function moneyPageForCityBlog(
  slug: string,
  title = "",
): InternalLink | null {
  const normalized = slug.trim().toLowerCase();
  for (const city of CITY_MONEY_PAGES) {
    if (!slugHasCityToken(normalized, city.slugToken) && !normalized.includes(city.slugToken)) {
      continue;
    }
    const bucket = detectServiceBucket(normalized, title);
    const pick =
      (bucket === "seo" && city.seo) ||
      (bucket === "ecommerce" && city.ecommerce) ||
      (bucket === "marketing" && city.marketing) ||
      city.webDesign ||
      city.seo ||
      city.ecommerce ||
      city.marketing;
    if (pick) return pick;
  }
  return null;
}

/** True when the blog slug competes with a city×service money page. */
export function isCityServiceBlogSlug(slug: string): boolean {
  return moneyPageForCityBlog(slug) != null;
}

function cityNamesForSlug(slug: string): string[] {
  const normalized = slug.toLowerCase();
  const names: string[] = [];
  for (const city of CITY_MONEY_PAGES) {
    if (!slugHasCityToken(normalized, city.slugToken) && !normalized.includes(city.slugToken)) {
      continue;
    }
    names.push(...city.cityNames);
  }
  return names;
}

/** Remove dangling localizers left after a city token was deleted (e.g. «في» alone). */
function tidyOrphanLocalizers(text: string): string {
  let out = text;
  for (let i = 0; i < 3; i++) {
    out = out
      .replace(/\s{2,}/g, " ")
      // keep a space before pipes/dashes after deletions («إلكترونية| خصم» → «إلكترونية | خصم»)
      .replace(/([^\s|–—])([|–—])/gu, "$1 $2")
      .replace(/\s+([,:.!؟?؛;])/gu, "$1")
      // «تصميم متجر في» / «stores in» at end or before punctuation
      .replace(/\s+(في|ب|بال|لـ?|من|إلى|الى|و)\s*(?=[|–—,:.!؟?؛;…]|$)/gu, "")
      .replace(/\s+(in|at|from|for|to|of)\s*(?=[|–—,:.!؟?;,…]|$)/gi, "")
      // After deleting «في المدينة»: «شركتك أو في أي منطقة» → «شركتك في أي منطقة»
      // Keep real alternatives like «أو في السيارة» (not followed by أي/منطقة/…)
      .replace(/\s+أو\s+في\s+(?=أي|منطقة|مدينة|مكان|موقع|دولة|بلد)/gu, " في ")
      .replace(/\s+او\s+في\s+(?=أي|منطقة|مدينة|مكان|موقع|دولة|بلد)/gu, " في ")
      // orphan localizer stuck before another tag-adjacent gap
      .replace(/\s+(في|ب|بال|in|at|from|for)\s+(?=\s|$)/giu, " ");
  }
  return out;
}

/** Count «أو في أي/منطقة…» remnants that the stripper will normalize to «في …». */
export function countOrFiLocationRemnants(text: string): number {
  if (!text) return 0;
  const re = /\s+أو\s+في\s+(?=أي|منطقة|مدينة|مكان|موقع|دولة|بلد)/gu;
  const re2 = /\s+او\s+في\s+(?=أي|منطقة|مدينة|مكان|موقع|دولة|بلد)/gu;
  return (text.match(re) || []).length + (text.match(re2) || []).length;
}

function stripCityTokens(text: string, cityNames: string[]): string {
  let out = text;
  // Longer names first so «القصيم» wins over «قصيم»
  const ordered = [...cityNames].sort((a, b) => b.length - a.length);
  for (const name of ordered) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Avoid \\b — it does not treat Arabic letters as word chars.
    const boundary = "($|[^\\p{L}\\p{N}_])";
    out = out
      .replace(new RegExp(`\\s*[|–—-]\\s*${escaped}(?=${boundary})`, "giu"), " ")
      // «في بريدة أو في أي» — remove «في بريدة أو» as one unit (before bare «في بريدة»)
      .replace(
        new RegExp(`\\s+في\\s+(?:مدينة\\s+)?${escaped}\\s+أو(?=\\s+في)`, "giu"),
        "",
      )
      .replace(
        new RegExp(`\\s+في\\s+(?:مدينة\\s+)?${escaped}\\s+او(?=\\s+في)`, "giu"),
        "",
      )
      .replace(new RegExp(`\\s+في\\s+مدينة\\s+${escaped}(?=${boundary})`, "giu"), "")
      .replace(new RegExp(`\\s+في\\s+${escaped}(?=${boundary})`, "giu"), "")
      // «بجدة أو في» / «بالقصيم أو في»
      .replace(
        new RegExp(`(^|[^\\p{L}\\p{N}_])ب(?:ال)?${escaped}\\s+أو(?=\\s+في)`, "giu"),
        "$1 ",
      )
      // «بجدة» / «بالرياض» — ب + optional ال
      .replace(new RegExp(`(^|[^\\p{L}\\p{N}_])ب(?:ال)?${escaped}(?=${boundary})`, "giu"), "$1 ")
      // «وبريدة» / «والرياض» — و + city (no space)
      .replace(new RegExp(`(^|[^\\p{L}\\p{N}_])و${escaped}(?=${boundary})`, "giu"), "$1 ")
      // «in Riyadh or in»
      .replace(
        new RegExp(
          `\\s+(?:in|at)\\s+(?:the\\s+city\\s+of\\s+)?${escaped}\\s+or(?=\\s+in\\b)`,
          "giu",
        ),
        "",
      )
      .replace(
        new RegExp(
          `\\s+(?:in|at|from|for|to)\\s+(?:the\\s+city\\s+of\\s+)?${escaped}(?=${boundary})`,
          "giu",
        ),
        "",
      )
      .replace(new RegExp(`(^|[^\\p{L}\\p{N}_])${escaped}(?=${boundary})`, "giu"), "$1 ");
  }
  return tidyOrphanLocalizers(out);
}

/**
 * Strip city names from titles / H1s / meta so the money page owns the local SERP.
 * Keeps industry/topic wording (عيادة، متجر، مقاولات…).
 */
export function stripCityFromBlogCopy(text: string, slug: string): string {
  if (!text?.trim()) return text;
  const names = cityNamesForSlug(slug);
  if (!names.length) return text;
  return stripCityTokens(text, names)
    .replace(/([|–—,:])\s*$/g, "")
    .trim();
}

/**
 * Strip city names from HTML body text nodes only (tags/attrs untouched).
 * Anchor tags are preserved so money-page links keep readable labels.
 */
export function stripCityFromBlogHtml(html: string, slug: string): string {
  if (!html?.trim() || !isCityServiceBlogSlug(slug)) return html;
  const names = cityNamesForSlug(slug);
  if (!names.length) return html;

  const anchors: string[] = [];
  const withoutAnchors = html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, (block) => {
    const idx = anchors.length;
    anchors.push(block);
    return `\u0000A${idx}\u0000`;
  });

  const stripped = withoutAnchors.replace(
    /(<[^>]+>)|([^<]+)/g,
    (match, tag: string | undefined, text: string | undefined) => {
      if (tag || text == null) return match;
      const leading = text.match(/^\s*/)?.[0] ?? "";
      const trailing = text.match(/\s*$/)?.[0] ?? "";
      const core = text.slice(leading.length, text.length - trailing.length);
      if (!core) return text;
      const cleaned = stripCityTokens(core, names).trim();
      return `${leading}${cleaned}${trailing}`;
    },
  );

  // Cross-tag orphans: «في <strong>الرياض</strong>» → city gone, «في» stuck before the tag
  const tidied = stripped
    .replace(
      /\s+في\s*((?:<(?:strong|b|em|span|mark)[^>]*>\s*<\/(?:strong|b|em|span|mark)>\s*)+)/giu,
      " ",
    )
    .replace(/\s+في\s*(?=<)/giu, " ")
    .replace(/\s+in\s*(?=<)/gi, " ")
    .replace(/\s{2,}/g, " ");

  return tidied.replace(/\u0000A(\d+)\u0000/g, (_, i) => anchors[Number(i)] ?? "");
}

/** Prefer money-page links when a blog is a city×service supporting article. */
export function cityMoneyLinksForBlogPost(post: BlogPost): InternalLink[] {
  const slug = (post.slug || "").trim();
  const money = moneyPageForCityBlog(slug, post.title || "");
  return money ? [money] : [];
}
