import type { PortfolioItem, WithId } from "@/types/cms";
import { portfolioItemSlug } from "@/lib/cms/admin-utils";

type PortfolioEnrichment = {
  resultsSummary: string;
  resultsSummaryEn?: string;
  url?: string;
};

/**
 * Public-facing results + live URLs when CMS fields are empty.
 * Copy stays factual (presence / clarity / booking path) — no invented metrics.
 */
const BY_SLUG: Record<string, PortfolioEnrichment> = {
  "luniermarina-yacht-management": {
    url: "https://lunayairmarina.com",
    resultsSummary:
      "موقع حي يعرض خدمات إدارة اليخوت من جدة والبحر الأحمر والخليج بوضوح للعميل.",
    resultsSummaryEn:
      "A live site that presents yacht-management services from Jeddah, the Red Sea, and the Gulf with clarity.",
  },
  "al-general-car-rental": {
    resultsSummary:
      "موقع حي في دبي يعرض الأسطول ويوجّه العميل للحجز أو واتساب من أول شاشة.",
    resultsSummaryEn:
      "A live Dubai site that presents the fleet and sends the customer to book or WhatsApp from the first screen.",
  },
  boatpro: {
    resultsSummary:
      "منصة حية لحجز وتشغيل الخدمات البحرية مع مسارات واضحة للضيوف والملاك والمراسي.",
    resultsSummaryEn:
      "A live platform for marine booking and operations with clear paths for guests, owners, and marinas.",
  },
  "my-bag": {
    resultsSummary:
      "متجر حي يعرض الحقائب والعروض بتجربة تسوّق واضحة على الموبايل وسطح المكتب.",
    resultsSummaryEn:
      "A live store that presents bags and offers with a clear shopping experience on mobile and desktop.",
  },
  vee: {
    resultsSummary:
      "متجر حي يعرض مجموعات VEE ويمكّن التصفّح والشراء على الموبايل وسطح المكتب.",
    resultsSummaryEn:
      "A live store that presents VEE collections and lets customers browse and buy on mobile and desktop.",
  },
  "vip-padel": {
    resultsSummary:
      "منصة أوضح للحجز: الملاعب والمواعيد ظاهرة، وطلب الحجز أسهل من المراسلة اليدوية.",
    resultsSummaryEn:
      "A clearer booking platform: courts and slots are visible, and requesting a booking is easier than manual messaging.",
  },
  "malekcure-concrete-cutting-website": {
    url: "https://malekcure.com",
    resultsSummary:
      "موقع حي يعرض خدمات وفروع MalekCure لعملاء يبحثون عن قص وتخريم الخرسانة في السعودية.",
    resultsSummaryEn:
      "A live site that presents MalekCure services and branches for customers seeking concrete cutting in Saudi Arabia.",
  },
  "cuttinganddrillingexperts-concrete-cutting-website": {
    url: "https://cuttinganddrillingexperts.com",
    resultsSummary:
      "موقع حي يشرح الخدمات والمدن ويوجّه العميل لطلب عرض سعر أو اتصال.",
    resultsSummaryEn:
      "A live site that explains services and cities and sends the customer to a quote or a call.",
  },
  alforsancladding: {
    url: "https://alforsancladding.com",
    resultsSummary:
      "موقع حي يعرّف بالفرسان في المنصورة ويحوّل الزائر إلى اتصال أو واتساب.",
    resultsSummaryEn:
      "A live site that introduces Al Forsan in Mansoura and converts visitors to a call or WhatsApp.",
  },
};

function lookup(item: Pick<PortfolioItem, "id" | "slug" | "title">): PortfolioEnrichment | undefined {
  const slug = portfolioItemSlug(item as PortfolioItem).trim().toLowerCase();
  return BY_SLUG[slug] ?? BY_SLUG[item.id];
}

/** Fill missing resultsSummary / url from the known public map (does not invent metrics). */
export function enrichPortfolioItem<T extends PortfolioItem>(item: T): T {
  const extra = lookup(item);
  if (!extra) return item;
  return {
    ...item,
    resultsSummary: item.resultsSummary?.trim() || extra.resultsSummary,
    resultsSummaryEn: item.resultsSummaryEn?.trim() || extra.resultsSummaryEn,
    url: item.url?.trim() || extra.url,
  };
}

export function enrichPortfolioDocs(items: WithId<PortfolioItem>[]): WithId<PortfolioItem>[] {
  return items.map((item) => enrichPortfolioItem(item));
}
