import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cityArticleLinks, landingCityToken, withCityArticleLinks } from "@/lib/seo/city-article-links";
import { getLandingPageByPath } from "@/lib/seo/landing-pages";

const posts = [
  { id: "1", slug: "website-design-company-riyadh", title: "تصميم مواقع في الرياض", status: "published" },
  { id: "2", slug: "seo-company-riyadh", title: "خدمات SEO في الرياض", status: "published" },
  { id: "3", slug: "web-design-jeddah", title: "تصميم مواقع في جدة", titleEn: "Website Design | **", status: "published" },
  { id: "4", slug: "seo-company-services-jeddah", title: "شركة SEO في جدة", status: "published" },
  { id: "5", slug: "company-website-design-jeddah", title: "تصميم مواقع الشركات في جدة", status: "published" },
  { id: "6", slug: "ecommerce-store-design-jeddah", title: "تصميم متجر في جدة", status: "published" },
  { id: "7", slug: "seo-services-jeddah", title: "خدمات SEO في جدة", status: "published" },
  { id: "8", slug: "geo-company-jeddah", title: "ظهور جدة", status: "published" },
  { id: "9", slug: "construction-company-website-systems-jeddah", title: "مواقع المقاولات في جدة", status: "published" },
  { id: "10", slug: "hospital-management-system-development-jeddah", title: "نظام مستشفى في جدة", status: "published" },
  { id: "11", slug: "sports-field-booking-system-jeddah", title: "حجز ملاعب في جدة", status: "published" },
  { id: "12", slug: "custom-website-development-company-saudi-arabia", title: "برمجة مواقع في السعودية", status: "published" },
] as never[];

describe("city article links", () => {
  it("maps city landings and ignores the national page", () => {
    assert.equal(landingCityToken("/web-design-jeddah"), "jeddah");
    assert.equal(landingCityToken("/seo-riyadh"), "riyadh");
    assert.equal(landingCityToken("/web-design-saudi-arabia"), null);
    assert.equal(landingCityToken("/seo-services"), null);
  });

  it("returns every matching city article and keeps national pages unchanged", () => {
    const jeddah = cityArticleLinks("/web-design-jeddah", posts, "ar");
    assert.equal(jeddah.length, 9);
    const jeddahEn = cityArticleLinks("/web-design-jeddah", posts, "en");
    assert.equal(jeddahEn.some((link) => link.label.includes("*")), false);
    assert.ok(jeddahEn.some((link) => link.href.endsWith("/blog/web-design-jeddah") && /jeddah/i.test(link.label)));
    assert.ok(jeddah.every((link) => link.href.includes("jeddah")));
    assert.equal(cityArticleLinks("/web-design-riyadh", posts, "ar").length, 2);
    assert.equal(cityArticleLinks("/web-design-saudi-arabia", posts, "ar").length, 0);
  });

  it("adds Saudi article links and replaces the short city blog subset", () => {
    const saudi = getLandingPageByPath("/web-design-saudi-arabia");
    assert.ok(saudi);
    const saudiBlogs = (saudi?.relatedLinks ?? []).filter((link) => link.href.startsWith("/blog/"));
    assert.equal(saudiBlogs.length, 4);

    const jeddah = getLandingPageByPath("/web-design-jeddah");
    assert.ok(jeddah);
    const attached = withCityArticleLinks(jeddah!, posts, "ar");
    assert.equal(attached.cityArticleLinks?.length, 9);
    assert.equal((attached.relatedLinks ?? []).some((link) => link.href.startsWith("/blog/")), false);
  });
});
