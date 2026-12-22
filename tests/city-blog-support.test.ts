import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cityMoneyLinksForBlogPost, moneyPageForCityBlog } from "@/lib/seo/city-blog-support";
import { cityBlogLandingPath } from "@/lib/seo/city-blog-redirects";
import { normalizeBlogTitle } from "@/lib/seo/blog-title";
import { formatPostDate } from "@/lib/date-utils";
import { isolateBidiInHtml } from "@/lib/bidi";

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
    assert.equal(cityBlogLandingPath("seo-company-dammam"), null);
    assert.equal(cityBlogLandingPath("seo-company-khobar"), null);
    assert.equal(cityBlogLandingPath("seo-services-jeddah"), null);
    assert.equal(cityBlogLandingPath("seo-sharjah"), null);
    const links = cityMoneyLinksForBlogPost({
      slug: "seo-company-dammam",
      title: "خدمات SEO في الدمام",
    } as never);
    assert.equal(links[0]?.href, "/seo-services");
    assert.equal(links[1]?.href, "/web-design-dammam");
  });

  it("301s generic city copies to the city landing", () => {
    assert.equal(cityBlogLandingPath("seo-company-riyadh"), "/seo-riyadh");
    assert.equal(cityBlogLandingPath("company-website-design-dubai"), "/web-design-dubai");
  });
});

describe("blog titles", () => {
  it("restores the city and drops discount, phone, and brand", () => {
    const title = normalizeBlogTitle("شركة تحسين محركات البحث | خصم 11%", "seo-company-riyadh", "ar");
    assert.match(title, /الرياض/);
    assert.doesNotMatch(title, /خصم|Top1Markting|\d{8,}/);
    assert.ok(title.length < 60);
    const en = normalizeBlogTitle("SEO Company | 11% Discount", "seo-company-riyadh", "en");
    assert.match(en, /Riyadh/);
    assert.ok(en.length < 60);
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
  });
});
