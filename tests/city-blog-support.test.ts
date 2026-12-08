import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  countOrFiLocationRemnants,
  isCityServiceBlogSlug,
  moneyPageForCityBlog,
  stripCityFromBlogCopy,
  stripCityFromBlogHtml,
} from "@/lib/seo/city-blog-support";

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

  it("strips city names from supporting titles", () => {
    assert.equal(
      stripCityFromBlogCopy("تصميم متجر إلكتروني في الرياض", "ecommerce-store-design-company-riyadh"),
      "تصميم متجر إلكتروني",
    );
    assert.equal(
      stripCityFromBlogCopy(
        "شركة تصميم مواقع شركات بجدة – مواقع احترافية | Top1Markting",
        "company-website-design-jeddah",
      ),
      "شركة تصميم مواقع شركات – مواقع احترافية | Top1Markting",
    );
    assert.equal(
      stripCityFromBlogCopy("شركة تصميم متاجر إلكترونية في الرياض | خصم 9%", "ecommerce-store-design-company-riyadh"),
      "شركة تصميم متاجر إلكترونية | خصم 9%",
    );
    assert.equal(
      stripCityFromBlogCopy(
        "تصميم مواقع شركات بالقصيم وبريدة مع Top1Markting",
        "company-website-design-al-qassim",
      ),
      "تصميم مواقع شركات مع Top1Markting",
    );
    assert.equal(
      stripCityFromBlogCopy(
        "سواء كانت شركتك في بريدة أو في أي منطقة أخرى",
        "company-website-design-al-qassim",
      ),
      "سواء كانت شركتك في أي منطقة أخرى",
    );
    // Must consume «في بريدة أو» together — not leave a lone «أو»
    assert.equal(
      stripCityFromBlogCopy(
        "سواء كانت شركتك في القصيم أو في أي منطقة أخرى",
        "company-website-design-al-qassim",
      ),
      "سواء كانت شركتك في أي منطقة أخرى",
    );
    assert.doesNotMatch(
      stripCityFromBlogCopy(
        "سواء كانت شركتك في بريدة أو في أي منطقة أخرى",
        "company-website-design-al-qassim",
      ),
      /\sأو\s/,
    );
    assert.match(
      stripCityFromBlogCopy(
        "بين اجتماعين، أو في السيارة على الطريق",
        "ecommerce-store-design-company-riyadh",
      ),
      /أو في السيارة/,
    );
    assert.equal(countOrFiLocationRemnants("شركتك أو في أي منطقة وأو في السيارة"), 1);
    assert.ok(isCityServiceBlogSlug("clinic-website-design-dubai"));
  });

  it("does not leave orphan localizers like trailing في", () => {
    // City inside a separate HTML text node after «في »
    const html = "<p>تصميم متجر إلكتروني في <strong>الرياض</strong> للشركات</p>";
    const out = stripCityFromBlogHtml(html, "ecommerce-store-design-company-riyadh");
    assert.doesNotMatch(out, /\sفي\s*</u);
    assert.doesNotMatch(out, /إلكتروني في/u);
    assert.match(out, /تصميم متجر إلكتروني/);
    assert.equal(
      stripCityFromBlogCopy("Ecommerce stores in Riyadh for brands", "ecommerce-store-design-company-riyadh"),
      "Ecommerce stores for brands",
    );
  });

  it("strips city names from HTML body text without breaking tags or money links", () => {
    const html =
      '<p>نصمم متاجر في الرياض للشركات</p><a href="/web-design-riyadh">تصميم مواقع الرياض</a><h2>في الرياض</h2>';
    const out = stripCityFromBlogHtml(html, "ecommerce-store-design-company-riyadh");
    assert.match(out, /<a href="\/web-design-riyadh">تصميم مواقع الرياض<\/a>/);
    assert.doesNotMatch(out, /<p>[^<]*في الرياض/);
    assert.doesNotMatch(out, /<h2>[^<]*الرياض/);
  });
});
