import type { BlogPost } from "@/types/cms";
import type { InternalLink } from "@/lib/seo/internal-links";

/**
 * City × service pages. Titles keep the city only when that service landing exists.
 * SEO posts for cities without an SEO landing stay published and link here
 * plus the national SEO page. City-blog 301s live on chore/city-post-redirects.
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

function cityForSlug(slug: string) {
  const normalized = slug.trim().toLowerCase();
  return CITY_MONEY_PAGES.find(
    (city) => slugHasCityToken(normalized, city.slugToken) || normalized.includes(city.slugToken),
  );
}

/** City landing for this article's own service, or null when that city page does not exist. */
export function cityServiceLandingForBlog(slug: string, title = ""): InternalLink | null {
  const city = cityForSlug(slug);
  if (!city) return null;
  const bucket = detectServiceBucket(slug.trim().toLowerCase(), title);
  if (bucket === "seo") return city.seo ?? null;
  if (bucket === "ecommerce") return null;
  if (bucket === "marketing") return null;
  return city.webDesign ?? null;
}

/** Money page for a city-targeting blog slug, if one exists. */
export function moneyPageForCityBlog(slug: string, title = ""): InternalLink | null {
  const city = cityForSlug(slug);
  if (!city) return null;
  const bucket = detectServiceBucket(slug.trim().toLowerCase(), title);
  const pick =
    (bucket === "seo" && city.seo) ||
    (bucket === "ecommerce" && city.ecommerce) ||
    (bucket === "marketing" && city.marketing) ||
    city.webDesign ||
    city.seo ||
    city.ecommerce ||
    city.marketing;
  return pick ?? null;
}

/** True when the blog slug targets a city that has a service landing. */
export function isCityServiceBlogSlug(slug: string): boolean {
  return moneyPageForCityBlog(slug) != null;
}

const NATIONAL_SEO_LINK: InternalLink = { href: "/seo-services", label: "خدمات SEO في السعودية" };

/** Prefer city and national service links for a city×service article. */
export function cityMoneyLinksForBlogPost(post: BlogPost): InternalLink[] {
  const slug = (post.slug || "").trim();
  const city = cityForSlug(slug);
  const money = moneyPageForCityBlog(slug, post.title || "");
  const links: InternalLink[] = [];
  if (city && detectServiceBucket(slug.toLowerCase(), post.title || "") === "seo" && !city.seo) {
    links.push(NATIONAL_SEO_LINK);
  }
  if (money && !links.some((link) => link.href === money.href)) links.push(money);
  return links;
}
