import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { resolvePublicSiteUrl, SITE_PRODUCTION_URL, SITE_URL } from "@/lib/site-config";
import { absoluteUrl, absoluteImageUrl } from "@/lib/seo";

describe("resolvePublicSiteUrl", () => {
  it("falls back to the production host when empty", () => {
    assert.equal(resolvePublicSiteUrl(""), SITE_PRODUCTION_URL);
    assert.equal(resolvePublicSiteUrl(null), SITE_PRODUCTION_URL);
    assert.equal(resolvePublicSiteUrl(undefined), SITE_PRODUCTION_URL);
  });

  it("never keeps localhost outside vite DEV (unit tests run with DEV=false)", () => {
    assert.equal(resolvePublicSiteUrl("http://localhost:8080"), SITE_PRODUCTION_URL);
    assert.equal(resolvePublicSiteUrl("http://127.0.0.1:8080"), SITE_PRODUCTION_URL);
  });

  it("rejects vercel preview hosts", () => {
    assert.equal(
      resolvePublicSiteUrl("https://top1-git-main-someone.vercel.app"),
      SITE_PRODUCTION_URL,
    );
  });

  it("normalizes apex and www to the canonical production host", () => {
    assert.equal(resolvePublicSiteUrl("https://top1markting.com"), SITE_PRODUCTION_URL);
    assert.equal(resolvePublicSiteUrl("https://www.top1markting.com/"), SITE_PRODUCTION_URL);
  });
});

describe("SITE_URL and absolute SEO helpers", () => {
  it("exposes a production SITE_URL in non-DEV builds", () => {
    assert.equal(SITE_URL, SITE_PRODUCTION_URL);
    assert.doesNotMatch(SITE_URL, /localhost|127\.0\.0\.1/i);
  });

  it("builds canonical and OG image URLs without localhost", () => {
    const page = absoluteUrl("/ar/web-design-riyadh");
    const image = absoluteImageUrl("/hero-top1-v3.webp");
    assert.equal(page, `${SITE_PRODUCTION_URL}/ar/web-design-riyadh`);
    assert.equal(image, `${SITE_PRODUCTION_URL}/hero-top1-v3.webp`);
    assert.doesNotMatch(page, /localhost/i);
    assert.doesNotMatch(image, /localhost/i);
  });
});
