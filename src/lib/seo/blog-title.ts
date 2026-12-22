import type { Locale } from "@/lib/i18n/locale";

const CITY_LABELS: Array<{ token: string; ar: string; en: string; aliases: string[] }> = [
  { token: "abu-dhabi", ar: "أبوظبي", en: "Abu Dhabi", aliases: ["أبوظبي", "ابوظبي", "أبو ظبي", "ابو ظبي", "Abu Dhabi"] },
  { token: "ras-al-khaimah", ar: "رأس الخيمة", en: "Ras Al Khaimah", aliases: ["رأس الخيمة", "راس الخيمة", "Ras Al Khaimah"] },
  { token: "al-bahah", ar: "الباحة", en: "Al Bahah", aliases: ["الباحة", "Al Bahah", "Baha"] },
  { token: "al-ain", ar: "العين", en: "Al Ain", aliases: ["العين", "Al Ain"] },
  { token: "buraidah", ar: "بريدة", en: "Buraidah", aliases: ["بريدة", "بريده", "Buraidah"] },
  { token: "qassim", ar: "القصيم", en: "Qassim", aliases: ["القصيم", "Qassim"] },
  { token: "riyadh", ar: "الرياض", en: "Riyadh", aliases: ["الرياض", "Riyadh"] },
  { token: "jeddah", ar: "جدة", en: "Jeddah", aliases: ["جدة", "جده", "Jeddah"] },
  { token: "dammam", ar: "الدمام", en: "Dammam", aliases: ["الدمام", "Dammam"] },
  { token: "khobar", ar: "الخبر", en: "Khobar", aliases: ["الخبر", "Khobar"] },
  { token: "dubai", ar: "دبي", en: "Dubai", aliases: ["دبي", "Dubai"] },
  { token: "sharjah", ar: "الشارقة", en: "Sharjah", aliases: ["الشارقة", "Sharjah"] },
  { token: "makkah", ar: "مكة", en: "Makkah", aliases: ["مكة", "مكه", "Makkah", "Mecca", "مكة المكرمة"] },
  { token: "madinah", ar: "المدينة المنورة", en: "Madinah", aliases: ["المدينة المنورة", "المدينة", "Madinah", "Medina"] },
  { token: "ajman", ar: "عجمان", en: "Ajman", aliases: ["عجمان", "Ajman"] },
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
    .replace(/\s*[|–—-]\s*Top1Markting\b/gi, "")
    .replace(/\bTop1Markting\b/gi, "")
    .replace(/خصم\s*\d+\s*%/gi, "")
    .replace(/\d+\s*%\s*(?:off|discount)/gi, "")
    .replace(/(?:\+|00)?\d[\d\s().-]{6,}\d/g, "")
    .replace(/\s*[|–—-]\s*$/g, "")
    .replace(/^\s*[|–—-]\s*/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([|–—-])/g, " $1")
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

function cityTitle(slug: string, locale: Locale, cityName: string): string {
  const joiner = locale === "en" ? "in" : "في";
  return `${serviceLabel(slug, locale)} ${joiner} ${cityName} — ${benefitLabel(slug, locale)}`;
}

/** Public blog title/H1: keep the city, drop discounts, phones, and the brand suffix. */
export function normalizeBlogTitle(raw: string, slug: string, locale: Locale): string {
  const city = cityFromSlug(slug);
  let title = stripBannedTitleBits(raw || "");
  if (city && !titleHasCity(title, city.aliases)) {
    title = cityTitle(slug, locale, locale === "en" ? city.en : city.ar);
  } else if (!title) {
    title = stripBannedTitleBits(raw) || raw.trim();
  }
  title = stripBannedTitleBits(title);
  if (city && titleHasCity(title, city.aliases) && !title.includes("—") && title.length + 3 + benefitLabel(slug, locale).length < 60) {
    title = `${title} — ${benefitLabel(slug, locale)}`;
  }
  if (city && !titleHasCity(title, city.aliases)) {
    title = cityTitle(slug, locale, locale === "en" ? city.en : city.ar);
  }
  return clipTitle(title);
}
