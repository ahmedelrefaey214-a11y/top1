/** اسم الموقع الرسمي */
export const SITE_NAME = "Top1Markting";

/** حساب تويتر */
export const SITE_TWITTER = "@Top1Markting";

/** مسار اللوجو الافتراضي (شفاف — public/logo.png) */
export const SITE_LOGO_URL = "/logo.png";

/** نسخة فاتحة للخلفيات الداكنة (فوتر / أدمن) */
export const SITE_LOGO_LIGHT_URL = "/logo-light.png";

/** أيقونة اللوجو فقط — فافيكون وأماكن مضغوطة */
export const SITE_LOGO_MARK_URL = "/logo-mark.png";

/** أيقونة فاتحة للخلفيات الداكنة */
export const SITE_LOGO_MARK_LIGHT_URL = "/logo-mark-light.png";

/** رقم واتساب الأساسي — السعودية */
export const SITE_WHATSAPP_NUMBER = "966549881368";

/** رقم هاتف/واتساب الإمارات (للعرض والاتصال) */
export const SITE_WHATSAPP_NUMBER_AE = "971507662114";

/** @deprecated استخدم SITE_WHATSAPP_NUMBER — للتوافق مع الاستدعاءات القديمة */
export const SITE_WHATSAPP_NUMBER_SA = SITE_WHATSAPP_NUMBER;

/** الرسالة الافتراضية عند فتح واتساب */
export const SITE_WHATSAPP_MESSAGE =
  "مرحباً Top1Markting، أحتاج معلومات عن خدماتكم في السعودية أو الإمارات.";

/** هاتف الإمارات للعرض والاتصال */
export const SITE_CONTACT_PHONE = "+971507662114";

/** هاتف السعودية للعرض والاتصال (نفس واتساب) */
export const SITE_CONTACT_PHONE_SA = "0549881368";

/** البريد الرسمي */
export const SITE_CONTACT_EMAIL = "top11markting@gmail.com";

/** نطاق الخدمة / العنوان الافتراضي */
export const SITE_ADDRESS =
  "نخدم الشركات في السعودية والإمارات — الرياض · دبي · أبوظبي · القصيم";

/** شعار الموقع الافتراضي */
export const SITE_TAGLINE =
  "وكالة رقمية تخدم السعودية والإمارات — تصميم مواقع · SEO · نمو قابل للقياس";

/** الدومين الإنتاجي المعتمد لـ SEO / Sitemap / Canonical */
export const SITE_PRODUCTION_URL = "https://www.top1markting.com";

/** true فقط أثناء `vite dev` — أي بناء/إنتاج يرفض localhost في SEO */
function isLocalDevRuntime(): boolean {
  try {
    if (typeof import.meta !== "undefined" && import.meta.env?.DEV === true) {
      return true;
    }
  } catch {
    /* ignore */
  }
  return false;
}

/**
 * يوحّد رابط الموقع العام ويرفض vercel/localhost في الإنتاج.
 * محلياً (`vite dev` فقط): يسمح بـ localhost لـ preview.
 * أي قيمة localhost خارج DEV → الدومين الإنتاجي (يمنع canonical/OG على 8080).
 */
export function resolvePublicSiteUrl(raw?: string | null): string {
  const fallback = SITE_PRODUCTION_URL;
  const value = (raw || "").trim().replace(/\/$/, "");
  if (!value) return fallback;

  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();

    if (host === "localhost" || host === "127.0.0.1") {
      return isLocalDevRuntime() ? value : fallback;
    }

    if (host.includes("vercel.app") || host.includes("vercel.com")) {
      return fallback;
    }

    if (host === "top1markting.com" || host === "www.top1markting.com") {
      return SITE_PRODUCTION_URL;
    }

    return fallback;
  } catch {
    return fallback;
  }
}

function readSiteUrlRaw(): string {
  if (typeof process !== "undefined" && process.env?.VITE_SITE_URL) {
    return process.env.VITE_SITE_URL;
  }
  try {
    const value = import.meta.env.VITE_SITE_URL;
    return typeof value === "string" ? value : "";
  } catch {
    return "";
  }
}

/** رابط عام للموقع — مصدر واحد بدون سحب firebase/app إلى مسارات SEO. */
export const SITE_URL = resolvePublicSiteUrl(readSiteUrlRaw());
