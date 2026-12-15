/**
 * Legacy `/sa/*` stubs used to 301 onto `/ar/sa/*`, which 404s.
 * Each known city maps to the live money landing; unknown `/sa/*` goes national.
 */
const SA_CITY_TARGETS: Record<string, { ar: string; en: string }> = {
  riyadh: { ar: "/ar/web-design-riyadh", en: "/en/web-design-riyadh" },
  jeddah: { ar: "/ar/web-design-jeddah", en: "/en/web-design-jeddah" },
  dammam: { ar: "/ar/web-design-dammam", en: "/en/web-design-dammam" },
  khobar: { ar: "/ar/web-design-khobar", en: "/en/web-design-khobar" },
  qassim: { ar: "/ar/web-design-qassim", en: "/en/web-design-qassim" },
  buraidah: { ar: "/ar/web-design-buraidah", en: "/en/web-design-buraidah" },
  dubai: { ar: "/ar/web-design-dubai", en: "/en/web-design-dubai" },
  "abu-dhabi": { ar: "/ar/web-design-abu-dhabi", en: "/en/web-design-abu-dhabi" },
  sharjah: { ar: "/ar/web-design-sharjah", en: "/en/web-design-sharjah" },
  saudi: { ar: "/ar/web-design-saudi-arabia", en: "/en/web-design-saudi-arabia" },
  "saudi-arabia": { ar: "/ar/web-design-saudi-arabia", en: "/en/web-design-saudi-arabia" },
};

export function saLegacyTarget(pathname: string): string | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  const match = path.match(/^\/(?:(ar|en)\/)?sa(?:\/([a-z0-9-]+))?$/i);
  if (!match) return null;
  const locale = match[1] === "en" ? "en" : "ar";
  const city = (match[2] || "").toLowerCase();
  if (!city) {
    return locale === "en" ? "/en/web-design-saudi-arabia" : "/ar/web-design-saudi-arabia";
  }
  const mapped = SA_CITY_TARGETS[city];
  if (mapped) return mapped[locale];
  return locale === "en" ? "/en/web-design-saudi-arabia" : "/ar/web-design-saudi-arabia";
}
