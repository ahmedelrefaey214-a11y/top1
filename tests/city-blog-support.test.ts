import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cityMoneyLinksForBlogPost, cityServiceLandingForBlog, moneyPageForCityBlog } from "@/lib/seo/city-blog-support";
import { normalizeBlogTitle } from "@/lib/seo/blog-title";
import { formatPostDate } from "@/lib/date-utils";
import { isolateBidiInHtml, unwrappedPhonesInHtml, unwrappedPhonesInText } from "@/lib/bidi";
import { SEO_LANDING_PAGES } from "@/lib/seo/landing-pages";
import { BLOG_EN } from "@/lib/i18n/blog-copy";
import { FALLBACK_BLOG_POSTS } from "@/lib/cms/fallback-data";
import { PERMANENT_REDIRECTS } from "@/lib/seo/permanent-redirects";

const CITY_PATHS = [
  "/web-design-riyadh",
  "/web-design-qassim",
  "/web-design-buraidah",
  "/web-design-dubai",
  "/web-design-abu-dhabi",
  "/web-design-jeddah",
  "/web-design-dammam",
  "/web-design-khobar",
  "/web-design-sharjah",
  "/seo-riyadh",
  "/seo-qassim",
  "/seo-buraidah",
  "/seo-dubai",
  "/seo-abu-dhabi",
];

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) for (const item of value) collectStrings(item, out);
  else if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectStrings(item, out);
  }
  return out;
}

describe("city blog support", () => {
  it("maps city×service blog slugs to money pages", () => {
    assert.equal(
      moneyPageForCityBlog("ecommerce-store-design-company-riyadh")?.href,
      "/ecommerce-development",
    );
    assert.equal(moneyPageForCityBlog("company-seo-dubai")?.href, "/seo-dubai");
    assert.equal(moneyPageForCityBlog("company-website-design-jeddah")?.href, "/web-design-jeddah");
    assert.equal(moneyPageForCityBlog("web-design-saudi-guide"), null);
  });

  it("keeps SEO articles for cities without an SEO landing and links them", () => {
    assert.equal(cityServiceLandingForBlog("seo-company-dammam"), null);
    assert.equal(cityServiceLandingForBlog("seo-company-khobar"), null);
    assert.equal(cityServiceLandingForBlog("seo-services-jeddah"), null);
    assert.equal(cityServiceLandingForBlog("seo-sharjah"), null);
    const links = cityMoneyLinksForBlogPost({
      slug: "seo-company-dammam",
      title: "خدمات SEO في الدمام",
    } as never);
    assert.equal(links[0]?.href, "/seo-services");
    assert.equal(links[1]?.href, "/web-design-dammam");
  });

  it("does not add city-blog 301s on this branch", () => {
    assert.equal(PERMANENT_REDIRECTS["/ar/blog/seo-company-riyadh"], undefined);
    assert.equal(PERMANENT_REDIRECTS["/ar/blog/company-website-design-dubai"], undefined);
    assert.equal(cityServiceLandingForBlog("seo-company-riyadh")?.href, "/seo-riyadh");
    assert.equal(cityServiceLandingForBlog("company-website-design-dubai")?.href, "/web-design-dubai");
  });
});

describe("blog titles", () => {
  it("keeps each article topic and adds the city from the slug", () => {
    const office = normalizeBlogTitle("شركة تصميم مواقع للمكاتب الهندسية | خصم 10%", "engineering-office-website-design-qassim", "ar");
    assert.ok(office.includes("للمكاتب الهندسية"), office);
    assert.ok(office.includes("القصيم"), office);
    const riyadh = normalizeBlogTitle("شركة تحسين محركات البحث | خصم 11%", "seo-company-riyadh", "ar");
    assert.match(riyadh, /الرياض/);
    assert.doesNotMatch(riyadh, /خصم|Top1Markting|\d{8,}/);

    const dammam = normalizeBlogTitle("شركة تحسين محركات البحث", "seo-company-dammam", "ar");
    assert.equal(dammam, "خدمات SEO في الدمام — تدقيق فني");
    const alAin = normalizeBlogTitle("شركة تحسين محركات البحث في العين | Top1Markting", "seo-company-al-ain", "ar");
    assert.match(alAin, /العين/);
    assert.notEqual(alAin, dammam);

    const hospital = normalizeBlogTitle(
      "شركة برمجة نظام إدارة المستشفيات والمراكز الطبية | حلول طبية متكاملة",
      "hospital-management-system-development-jeddah",
      "ar",
    );
    const company = normalizeBlogTitle(
      "شركة تصميم مواقع شركات – مواقع احترافية للشركات والمؤسسات | Top1Markting",
      "company-website-design-jeddah",
      "ar",
    );
    assert.match(hospital, /المستشفيات/);
    assert.match(hospital, /جدة/);
    assert.match(company, /شركات/);
    assert.notEqual(hospital, company);
    assert.doesNotMatch(hospital, /صفحات سريعة للجوال/);

    const abuDhabi = normalizeBlogTitle(
      "شركة SEO بأبو ظبي | اتصل الآن واستفد من العرض - Top1Markting",
      "seo-company-abu-dhabi",
      "ar",
    );
    assert.doesNotMatch(abuDhabi, /اتصل الآن واستفد من العرض|Top1Markting/);
    assert.match(abuDhabi, /أبو ظبي|ابوظبي|أبوظبي/);

    const madinah = normalizeBlogTitle(
      "شركة تصميم مواقع إلكترونية بالمدينة المنورة للشركات والمؤسسات",
      "madinah-website-design-company",
      "ar",
    );
    assert.match(madinah, /المدينة المنورة/);
    assert.match(madinah, /للشركات والمؤسسات/);

    const madinahStore = normalizeBlogTitle(
      "E-commerce Store Design Company in Madinah | Call +966549881368 – Top1Markting",
      "ecommerce-store-design-madinah",
      "en",
    );
    assert.equal(madinahStore, "E-commerce Store Design Company in Madinah");
    const qassimCrm = normalizeBlogTitle(
      "CRM Development Company in Al | Customer & Sales Management",
      "crm-system-development-qassim",
      "en",
    );
    assert.equal(qassimCrm, "CRM Development Company in Al Qassim | Customer & Sales Management");
    assert.doesNotMatch(qassimCrm, /in Al in Qassim/);
  });

  it("drops discount and 750-riyal phrases from titles", () => {
    const samples: Array<[string, string, string]> = [
      ["تحسين الظهور في الذكاء الاصطناعي في العين | خصم 14%", "geo-company-al-ain", "ar"],
      ["شركة تصميم متاجر إلكترونية في العين | خصم 6%", "ecommerce-store-design-company-al-ain", "ar"],
      ["شركة تصميم مواقع في مكة | خصم 5%", "website-design-company-makkah", "ar"],
      ["شركة تصميم مواقع | خصم 7%", "website-design-company-riyadh", "ar"],
      ["أفضل شركة تطوير تطبيقات الويب بالإمارات | خصم 9%", "web-application-development-company-uae", "ar"],
      ["أفضل شركة برمجة وتطوير مواقع إلكترونية مخصصة بالسعودية | خصم 7%", "custom-website-development-company-saudi-arabia", "ar"],
      ["أفضل شركة إدارة SEO وتحسين محركات البحث بالسعودية | خصم 8%", "seo-campaign-management-company-saudi-arabia", "ar"],
      ["شركة برمجة برمجيات مخصصة للشركات بالإمارات | خصم 6%", "custom-software-development-company-uae", "ar"],
      ["شركة تصميم متاجر إلكترونية بالسعودية | خصم 10%", "ecommerce-store-design-company-saudi-arabia", "ar"],
      ["شركة تصميم مواقع الأندية الرياضية بالإمارات | خصم 20%", "sports-club-fitness-website-design-uae", "ar"],
      ["تصميم مواقع في المدينة المنورة | يبدأ من 750 ريال", "madinah-website-design-company", "ar"],
      ["شركة برمجة أنظمة إدارية | خصم 10% – Top1Markting", "administrative-systems-development-qassim", "ar"],
      ["شركة تصميم مواقع للمكاتب الهندسية | خصم 10%", "engineering-office-website-design-qassim", "ar"],
      ["تصميم مواقع شركات | خصم 10% من Top1Markting", "company-website-design-al-qassim", "ar"],
    ];
    const qassimCompany = normalizeBlogTitle(
      "تصميم مواقع شركات | خصم 10% من Top1Markting",
      "company-website-design-al-qassim",
      "ar",
    );
    assert.equal(qassimCompany, "تصميم مواقع شركات في القصيم");
    const rest: Array<[string, string, string]> = [
      ["تصميم مواقع | يبدأ من 750 ريال", "website-design-company-qassim-buraidah", "ar"],
      ["SEO Company | 11% Discount", "seo-company-riyadh", "en"],
      ["Website Design in Madinah | From SAR 750", "madinah-website-design-company", "en"],
      ["تصميم منيو QR| 500 ريال | تصميم منيو QR بخصم خاص", "qr-menu-design-al-bahah", "ar"],
    ];
    for (const [raw, slug, locale] of [...samples, ...rest]) {
      const title = normalizeBlogTitle(raw, slug, locale as "ar" | "en");
      assert.doesNotMatch(title, /خصم|discount|750|SAR/i, `${slug}: ${title}`);
      assert.doesNotMatch(title, /\|\s*من\s/, `${slug}: ${title}`);
      assert.ok(title.length > 0, `${slug}: ${title}`);
    }
  });
});

describe("article dates and phones", () => {
  it("formats a fixed Gregorian date and hides invalid values", () => {
    assert.match(formatPostDate("2024-03-15T00:00:00.000Z", "ar"), /2024/);
    assert.equal(formatPostDate("", "ar"), "");
  });

  it("wraps a Saudi phone inside Arabic copy", () => {
    const html = isolateBidiInHtml("<p>اتصل على 0549881368 اليوم</p>");
    assert.match(html, /<bdi dir="ltr">0549881368<\/bdi>/);
    assert.deepEqual(unwrappedPhonesInHtml(html), []);
  });

  it("fails if a city page or article phone is left outside bdi", () => {
    const cityPages = SEO_LANDING_PAGES.filter((page) => CITY_PATHS.includes(page.path));
    assert.ok(cityPages.length >= CITY_PATHS.length - 2);
    for (const page of cityPages) {
      for (const text of collectStrings(page)) {
        assert.deepEqual(unwrappedPhonesInText(text), [], `${page.path}: ${text}`);
      }
    }

    for (const post of FALLBACK_BLOG_POSTS) {
      const html = isolateBidiInHtml(`${post.title} ${post.excerpt} ${post.content}`);
      assert.deepEqual(unwrappedPhonesInHtml(html), [], post.slug);
    }
    for (const [slug, copy] of Object.entries(BLOG_EN)) {
      const html = isolateBidiInHtml(`${copy.title} ${copy.excerpt} ${copy.content ?? ""}`);
      assert.deepEqual(unwrappedPhonesInHtml(`<p>نص ${html}</p>`), [], slug);
    }

    const bare = "<p>تواصل على +971 50 766 2114 الآن</p>";
    assert.ok(unwrappedPhonesInHtml(bare).length > 0);
    assert.deepEqual(unwrappedPhonesInHtml(isolateBidiInHtml(bare)), []);

    const blogRoute = readFileSync("src/routes/blog.$slug.tsx", "utf8");
    const landing = readFileSync("src/components/seo/SeoLandingTemplate.tsx", "utf8");
    assert.match(blogRoute, /isolateBidiInHtml/);
    assert.match(blogRoute, /BidiText text=\{displayTitle\}/);
    assert.match(blogRoute, /BidiText text=\{displayExcerpt\}/);
    assert.match(landing, /BidiText text=\{page\.h1\}/);
    assert.match(landing, /BidiText text=\{p\}/);
    assert.match(landing, /BidiText text=\{faq\.answer\}/);
  });
});
