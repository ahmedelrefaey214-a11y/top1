import type { Locale } from "@/lib/i18n/locale";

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

function citiesFromSlug(slug: string) {
  const normalized = slug.toLowerCase();
  return CITY_LABELS.filter((city) => normalized.includes(city.token));
}

function serviceLabel(slug: string, locale: Locale): string {
  const hay = slug.toLowerCase();
  if (/\bseo\b|seo-/.test(hay)) return locale === "en" ? "SEO services" : "خدمات SEO";
  if (/ecommerce|e-commerce|store/.test(hay)) return locale === "en" ? "Ecommerce store design" : "تصميم متجر إلكتروني";
  if (/marketing|advertis|ads/.test(hay)) return locale === "en" ? "Digital marketing" : "تسويق رقمي";
  return locale === "en" ? "Website design" : "تصميم مواقع";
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
    .replace(/\bspecial offer\b/gi, "")
    .replace(/اتصل الآن واستفد من العرض/gi, "")
    .replace(/\s*[|–—-]?\s*\bcall(?:\s+now)?\b\s*$/gi, "")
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

function titleHasCity(title: string, aliases: string[]): boolean {
  const hay = title.toLowerCase();
  return aliases.some((alias) => hay.includes(alias.toLowerCase()));
}

/** Prefer the article title, then its meta title, so an empty CMS title still names the topic. */
export function blogTitleSource(title: string | undefined, metaTitle: string | undefined): string {
  return (title || "").trim() || (metaTitle || "").trim();
}

/** Public blog title/H1: the article topic, plus its city when the slug names one. */
export function normalizeBlogTitle(raw: string, slug: string, locale: Locale): string {
  const cities = citiesFromSlug(slug);
  let title = stripBannedTitleBits(raw || "");
  if (!title) title = serviceLabel(slug, locale);
  if (locale === "ar" && slug === "seo-company-dammam") {
    title = "خدمات SEO في الدمام — تدقيق فني";
  }
  if (cities.some((item) => item.token === "qassim")) {
    title = title.replace(/\bin Al\b(?!\s+(?:Ain|Bahah|Baha|Qassim)\b)/gi, "in Al Qassim");
  }
  const buraidah = cities.find((item) => item.token === "buraidah");
  const qassim = cities.find((item) => item.token === "qassim");
  if (buraidah && qassim && locale === "ar" && titleHasCity(title, buraidah.aliases) && !titleHasCity(title, qassim.aliases)) {
    title = title.replace(/بريدة|بريده/, "بريدة والقصيم");
  } else if (buraidah && qassim && locale === "en" && titleHasCity(title, buraidah.aliases) && !titleHasCity(title, qassim.aliases)) {
    title = `${title} and Qassim`;
  }
  const missing = cities.filter((item) => !titleHasCity(title, item.aliases));
  if (missing.length === 1 && cities.length === 1) {
    const cityName = locale === "en" ? missing[0].en : missing[0].ar;
    const joiner = locale === "en" ? "in" : "في";
    title = `${title} ${joiner} ${cityName}`;
  } else if (missing.length > 0) {
    const names = missing.map((item) => (locale === "en" ? item.en : item.ar));
    const joiner = locale === "en" ? "in" : "في";
    const label = locale === "en" ? names.join(" and ") : names.join(" و");
    title = `${title} ${joiner} ${label}`;
  }
  return stripBannedTitleBits(title);
}
