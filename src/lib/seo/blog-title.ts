import type { Locale } from "@/lib/i18n/locale";
import { cityServiceLandingForBlog } from "@/lib/seo/city-blog-support";

const CITY_LABELS: Array<{ token: string; ar: string; en: string; aliases: string[] }> = [
  { token: "abu-dhabi", ar: "أبوظبي", en: "Abu Dhabi", aliases: ["أبوظبي", "ابوظبي", "أبو ظبي", "ابو ظبي", "Abu Dhabi"] },
  { token: "ras-al-khaimah", ar: "رأس الخيمة", en: "Ras Al Khaimah", aliases: ["رأس الخيمة", "راس الخيمة", "Ras Al Khaimah"] },
  { token: "al-bahah", ar: "الباحة", en: "Al Bahah", aliases: ["الباحة", "بالباحة", "Al Bahah", "Baha"] },
  { token: "al-ain", ar: "العين", en: "Al Ain", aliases: ["العين", "Al Ain"] },
  { token: "buraidah", ar: "بريدة", en: "Buraidah", aliases: ["بريدة", "بريده", "Buraidah"] },
  { token: "qassim", ar: "القصيم", en: "Qassim", aliases: ["القصيم", "بالقصيم", "Qassim"] },
  { token: "riyadh", ar: "الرياض", en: "Riyadh", aliases: ["الرياض", "بالرياض", "Riyadh"] },
  { token: "jeddah", ar: "جدة", en: "Jeddah", aliases: ["جدة", "جده", "بجدة", "Jeddah"] },
  { token: "dammam", ar: "الدمام", en: "Dammam", aliases: ["الدمام", "بالدمام", "Dammam"] },
  { token: "khobar", ar: "الخبر", en: "Khobar", aliases: ["الخبر", "بالخبر", "Khobar"] },
  { token: "dubai", ar: "دبي", en: "Dubai", aliases: ["دبي", "بدبي", "Dubai"] },
  { token: "sharjah", ar: "الشارقة", en: "Sharjah", aliases: ["الشارقة", "بالشارقة", "Sharjah"] },
  { token: "makkah", ar: "مكة", en: "Makkah", aliases: ["مكة المكرمة", "مكة", "مكه", "بمكة", "Makkah", "Mecca"] },
  { token: "madinah", ar: "المدينة المنورة", en: "Madinah", aliases: ["المدينة المنورة", "Madinah", "Medina"] },
  { token: "ajman", ar: "عجمان", en: "Ajman", aliases: ["عجمان", "بعجمان", "Ajman"] },
];

function cityFromSlug(slug: string) {
  const normalized = slug.toLowerCase();
  return CITY_LABELS.find((city) => normalized.includes(city.token)) ?? null;
}

function serviceLabel(slug: string, locale: Locale): string {
  const hay = slug.toLowerCase();
  if (/\bseo\b|seo-/.test(hay)) return locale === "en" ? "SEO services" : "خدمات SEO";
  if (/ecommerce|e-commerce|store/.test(hay)) return locale === "en" ? "Ecommerce store design" : "تصميم متجر إلكتروني";
  if (/marketing|advertis|ads/.test(hay)) return locale === "en" ? "Digital marketing" : "تسويق رقمي";
  return locale === "en" ? "Website design" : "تصميم مواقع";
}

function benefitLabel(slug: string, locale: Locale): string {
  const hay = slug.toLowerCase();
  if (/\bseo\b|seo-/.test(hay)) return locale === "en" ? "technical audit" : "تدقيق فني";
  if (/ecommerce|e-commerce|store/.test(hay)) return locale === "en" ? "local checkout" : "دفع محلي";
  if (/marketing|advertis|ads/.test(hay)) return locale === "en" ? "qualified leads" : "استفسارات مؤهلة";
  return locale === "en" ? "fast mobile pages" : "صفحات سريعة للجوال";
}

function stripBannedTitleBits(title: string): string {
  return title
    .replace(/\s*[|–—-]\s*(?:من|from)\s*Top1Markting\b/gi, "")
    .replace(/\s*(?:من|from)\s*Top1Markting\b/gi, "")
    .replace(/\s*[|–—-]\s*Top1Markting\b/gi, "")
    .replace(/\bTop1Markting\b/gi, "")
    .replace(/ب?خصم(?:\s*\d+\s*%|\s*خاص)?/gi, "")
    .replace(/\d+\s*%\s*(?:off|discount)/gi, "")
    .replace(/\bspecial discount\b/gi, "")
    .replace(/يبدأ من\s*750\s*ريال/gi, "")
    .replace(/from\s*SAR\s*750/gi, "")
    .replace(/(?:\+|00)?\d[\d\s().-]{6,}\d/g, "")
    .replace(/\s*\|\s*/g, " | ")
    .replace(/(?:\s*\|\s*){2,}/g, " | ")
    .replace(/\s*[|–—-]\s*$/g, "")
    .replace(/^\s*[|–—-]\s*/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function clipTitle(title: string): string {
  if (title.length < 60) return title;
  const cut = title.slice(0, 59);
  const breakAt = Math.max(cut.lastIndexOf(" — "), cut.lastIndexOf(" "), cut.lastIndexOf("–"));
  return (breakAt > 24 ? cut.slice(0, breakAt) : cut).trim();
}

function titleHasCity(title: string, aliases: string[]): boolean {
  const hay = title.toLowerCase();
  return aliases.some((alias) => hay.includes(alias.toLowerCase()));
}

function stripCityFromTitle(title: string, aliases: string[]): string {
  let next = title;
  const ordered = [...aliases].sort((a, b) => b.length - a.length);
  for (const alias of ordered) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    next = next
      .replace(new RegExp(`(^|[^\\p{L}\\p{N}])و?ب(?:ال)?${escaped}`, "giu"), "$1")
      .replace(new RegExp(`\\s*(?:في|in)\\s+${escaped}`, "giu"), "")
      .replace(new RegExp(escaped, "giu"), "");
  }
  return next
    .replace(/\s{2,}/g, " ")
    .replace(/^[|–—:\s]+|[|–—:\s]+$/g, "")
    .trim();
}

function cityTitle(slug: string, locale: Locale, cityName: string): string {
  const joiner = locale === "en" ? "in" : "في";
  return `${serviceLabel(slug, locale)} ${joiner} ${cityName} — ${benefitLabel(slug, locale)}`;
}

/** Public blog title/H1. City name stays only when that article has its own city landing. */
export function normalizeBlogTitle(raw: string, slug: string, locale: Locale): string {
  const city = cityFromSlug(slug);
  const hasCityPage = Boolean(cityServiceLandingForBlog(slug, raw));
  let title = stripBannedTitleBits(raw || "");
  if (city && !hasCityPage) {
    title = stripCityFromTitle(title, city.aliases);
    if (!title) title = serviceLabel(slug, locale);
  } else if (city && hasCityPage && !titleHasCity(title, city.aliases)) {
    const cityName = locale === "en" ? city.en : city.ar;
    const joiner = locale === "en" ? "in" : "في";
    const withCity = title ? `${title} ${joiner} ${cityName}` : cityTitle(slug, locale, cityName);
    title = withCity.length < 60 ? withCity : cityTitle(slug, locale, cityName);
  } else if (!title) {
    title = stripBannedTitleBits(raw) || raw.trim();
  }
  title = stripBannedTitleBits(title);
  if (city && hasCityPage && !titleHasCity(title, city.aliases)) {
    title = cityTitle(slug, locale, locale === "en" ? city.en : city.ar);
  }
  if (city && !hasCityPage) title = stripCityFromTitle(title, city.aliases);
  return clipTitle(title);
}
