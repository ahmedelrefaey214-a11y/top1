import type { SiteSettings } from "@/types/cms";
import {
  SITE_ADDRESS,
  SITE_CONTACT_EMAIL,
  SITE_CONTACT_PHONE,
  SITE_CONTACT_PHONE_SA,
  SITE_LOGO_URL,
  SITE_WHATSAPP_MESSAGE,
  SITE_WHATSAPP_NUMBER,
} from "@/lib/site-config";
import { sanitizePublicImageUrl } from "@/lib/security/image-url";
import { SITE_SOCIAL } from "@/lib/site-social";

const STALE_PHONE_FRAGMENTS = ["537309257"];

const DEFAULT_ROBOTS_TXT = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /api/
Disallow: /api

Sitemap: https://www.top1markting.com/sitemap.xml`;

function digitsOnly(value?: string | null): string {
  return (value || "").replace(/\D/g, "");
}

function isStalePhone(value?: string | null): boolean {
  const d = digitsOnly(value);
  if (!d) return true;
  return STALE_PHONE_FRAGMENTS.some((frag) => d.includes(frag.replace(/\D/g, "")));
}

function isUaePhone(value?: string | null): boolean {
  return digitsOnly(value).startsWith("971");
}

function isSaPhone(value?: string | null): boolean {
  const d = digitsOnly(value);
  return d.startsWith("966") || (d.startsWith("05") && d.length === 10);
}

function isValidGulfWhatsApp(value?: string | null): boolean {
  const d = digitsOnly(value);
  return d.startsWith("971") || d.startsWith("966");
}

/** عنوان قديم يظهر السعودية فقط — نحدّثه لنطاق البلدين */
function needsDualMarketAddress(address?: string | null): boolean {
  const a = (address || "").trim();
  if (!a) return true;
  if (/الإمارات|دبي|أبوظبي|UAE|Dubai|Abu\s*Dhabi/i.test(a)) return false;
  return /بريدة|القصيم|Buraidah|Qassim|السعودية فقط/i.test(a);
}

function ensureCrawlBlocksInRobots(robotsTxt: string): string {
  let next = robotsTxt.trim();
  if (!/Disallow:\s*\/admin/i.test(next)) {
    if (/^Sitemap:/im.test(next)) {
      next = next.replace(/^Sitemap:/im, "Disallow: /admin\nDisallow: /admin/\n\nSitemap:");
    } else {
      next = `${next}\nDisallow: /admin\nDisallow: /admin/\n`;
    }
  }
  if (!/Disallow:\s*\/api/i.test(next)) {
    if (/^Sitemap:/im.test(next)) {
      next = next.replace(/^Sitemap:/im, "Disallow: /api/\nDisallow: /api\n\nSitemap:");
    } else {
      next = `${next}\nDisallow: /api/\nDisallow: /api\n`;
    }
  }
  return next;
}

/** يوحّد بيانات الاتصال للعرض العام (يتجاوز الأرقام القديمة في CMS). */
export function normalizePublicSiteSettings(
  raw: SiteSettings | null | undefined,
): SiteSettings | null {
  if (!raw) return null;

  const rawPhone = raw.contactPhone?.trim() || "";
  const rawWa = raw.whatsappNumber?.trim() || "";
  const rawSa = raw.contactPhoneSa?.trim() || "";

  // واتساب أساسي = السعودية (966) ما لم يكن المخزّن سعودياً صالحاً
  const whatsappNumber =
    !isStalePhone(rawWa) && digitsOnly(rawWa).startsWith("966")
      ? digitsOnly(rawWa)
      : SITE_WHATSAPP_NUMBER;

  // هاتف العرض الأساسي = الإمارات
  const contactPhone =
    !isStalePhone(rawPhone) && isUaePhone(rawPhone) ? rawPhone : SITE_CONTACT_PHONE;

  // هاتف السعودية: من الحقل المخصص، أو من رقم قديم سعودي في contactPhone/whatsapp
  let contactPhoneSa = rawSa;
  if (!contactPhoneSa || isStalePhone(contactPhoneSa)) {
    if (!isStalePhone(rawPhone) && isSaPhone(rawPhone)) contactPhoneSa = rawPhone;
    else if (!isStalePhone(rawWa) && isSaPhone(rawWa) && isValidGulfWhatsApp(rawWa))
      contactPhoneSa = rawWa.startsWith("+") ? rawWa : `+${digitsOnly(rawWa)}`;
    else contactPhoneSa = SITE_CONTACT_PHONE_SA;
  }

  const robotsRaw = raw.robotsTxt?.trim() || "";
  const robotsTxt =
    robotsRaw.includes("vercel.app") ||
    robotsRaw.includes("top1-ten") ||
    !robotsRaw.includes("www.top1markting.com/sitemap.xml") ||
    !robotsRaw
      ? DEFAULT_ROBOTS_TXT
      : ensureCrawlBlocksInRobots(robotsRaw);

  const social = raw.socialLinks ?? {};
  const socialLinks = {
    facebook: social.facebook?.trim() || SITE_SOCIAL.facebook,
    instagram: social.instagram?.trim() || SITE_SOCIAL.instagram,
    twitter: social.twitter?.trim() || SITE_SOCIAL.twitter,
    linkedin: social.linkedin?.trim() || SITE_SOCIAL.linkedin,
  };

  return {
    ...raw,
    logoUrl: SITE_LOGO_URL,
    faviconUrl: "/favicon.ico",
    contactPhone,
    contactPhoneSa,
    whatsappNumber,
    whatsappMessage: raw.whatsappMessage?.trim() || SITE_WHATSAPP_MESSAGE,
    contactEmail: raw.contactEmail?.trim() || SITE_CONTACT_EMAIL,
    address: needsDualMarketAddress(raw.address) ? SITE_ADDRESS : raw.address.trim(),
    robotsTxt,
    socialLinks,
    heroImageUrl: sanitizePublicImageUrl(raw.heroImageUrl),
    heroImageUrlEn: sanitizePublicImageUrl(raw.heroImageUrlEn),
  };
}
