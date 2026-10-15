import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { normalizeInternalHref } from "@/lib/seo/internal-href";
import { sanitizeCmsHtml } from "@/lib/server/sanitize-cms-html";

describe("normalizeInternalHref", () => {
  it("strips utm tracking from own-domain links and keeps them on the same destination", () => {
    assert.equal(normalizeInternalHref("https://www.top1markting.com/ar?utm_source=chatgpt.com"), "/ar");
    assert.equal(
      normalizeInternalHref("https://www.top1markting.com/ar/contact?utm_source=chatgpt.com"),
      "/ar/contact",
    );
    assert.equal(
      normalizeInternalHref("https://top1markting.com/blog/web-design-dubai?utm_source=chatgpt.com&x=1#faq"),
      "/ar/blog/web-design-dubai?x=1#faq",
    );
  });

  it("resolves unprefixed paths to the /ar URL the server already 301s to", () => {
    assert.equal(normalizeInternalHref("/blog/seo-services-dubai"), "/ar/blog/seo-services-dubai");
    assert.equal(normalizeInternalHref("https://www.top1markting.com/"), "/ar");
    assert.equal(normalizeInternalHref("/portfolio/"), "/ar/portfolio");
  });

  it("applies permanent redirects directly (no redirect hop)", () => {
    assert.equal(normalizeInternalHref("/services/seo-optimization"), "/ar/services/seo");
    assert.equal(normalizeInternalHref("https://www.top1markting.com/pricing"), "/ar/contact");
  });

  it("keeps explicit /ar and /en links, dropping only a trailing slash", () => {
    assert.equal(normalizeInternalHref("/en/blog/seo-sharjah"), "/en/blog/seo-sharjah");
    assert.equal(normalizeInternalHref("/en/services/"), "/en/services");
  });

  it("leaves external, non-HTTP, fragment and malformed hrefs untouched", () => {
    for (const href of [
      "https://example.com/page?utm_source=x",
      "mailto:info@top1markting.com",
      "tel:+971500000000",
      "#section",
      "//evil.example/x",
      "https://www.top1markting.com/ar?\n\n<figure class=",
    ]) {
      assert.equal(normalizeInternalHref(href), href);
    }
  });
});

describe("sanitizeCmsHtml link normalization (Arabic and English bodies)", () => {
  it("normalizes internal links without touching link text or external links", () => {
    const ar = sanitizeCmsHtml(
      '<p><a href="https://www.top1markting.com/blog/seo-dubai?utm_source=chatgpt.com">خدمات SEO</a> و<a href="https://example.com">مصدر</a></p>',
    );
    assert.equal(
      ar,
      '<p><a href="/ar/blog/seo-dubai" rel="noopener noreferrer">خدمات SEO</a> و<a href="https://example.com" rel="noopener noreferrer">مصدر</a></p>',
    );
    const en = sanitizeCmsHtml('<p>See <a href="https://www.top1markting.com/?utm_source=chatgpt.com">our site</a>.</p>');
    assert.equal(en, '<p>See <a href="/ar" rel="noopener noreferrer">our site</a>.</p>');
  });
});
