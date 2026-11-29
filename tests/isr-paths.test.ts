import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CONTENT_ISR_SECONDS,
  LONG_ISR_SECONDS,
  blogPublishExtraPaths,
  isDynamicPath,
  phase1PublicPaths,
} from "../src/lib/seo/isr-paths.ts";
import { normalizeRevalidatePaths } from "../src/lib/server/revalidate.ts";

describe("ISR TTL constants", () => {
  it("uses ~6h for content and ~1d for long-lived pages", () => {
    assert.equal(CONTENT_ISR_SECONDS, 21600);
    assert.equal(LONG_ISR_SECONDS, 86400);
  });
});

describe("isDynamicPath", () => {
  it("keeps admin, api, and media dynamic", () => {
    assert.equal(isDynamicPath("/admin"), true);
    assert.equal(isDynamicPath("/admin/blog"), true);
    assert.equal(isDynamicPath("/api/leads"), true);
    assert.equal(isDynamicPath("/media/abc"), true);
  });

  it("allows contact pages to be ISR (form POST stays on /api/leads)", () => {
    assert.equal(isDynamicPath("/ar/contact"), false);
    assert.equal(isDynamicPath("/en/contact"), false);
    assert.equal(isDynamicPath("/contact"), false);
  });
});

describe("phase1PublicPaths + blog publish extras", () => {
  it("includes lists, legal pages, contact, sitemap, and landings", () => {
    const paths = phase1PublicPaths();
    for (const required of [
      "/ar",
      "/en",
      "/ar/blog",
      "/en/blog",
      "/ar/services",
      "/en/portfolio",
      "/ar/about",
      "/en/privacy",
      "/ar/terms",
      "/ar/contact",
      "/sitemap.xml",
      "/ar/web-design-riyadh",
    ]) {
      assert.ok(paths.includes(required), `missing ${required}`);
    }
  });

  it("blogPublishExtraPaths covers list, post, and sitemap for immediate refresh", () => {
    assert.deepEqual(blogPublishExtraPaths("my-new-post"), [
      "/ar/blog/my-new-post",
      "/en/blog/my-new-post",
      "/ar/blog",
      "/en/blog",
      "/sitemap.xml",
    ]);
  });

  it("normalizeRevalidatePaths(phase1) keeps sitemap and drops dynamic prefixes", () => {
    const paths = normalizeRevalidatePaths("phase1");
    assert.ok(paths.includes("/sitemap.xml"));
    assert.ok(paths.includes("/ar/blog"));
    assert.ok(!paths.some((p) => p.startsWith("/admin") || p.startsWith("/api")));
  });

  it("normalizeRevalidatePaths keeps blog extraPaths including sitemap", () => {
    const paths = normalizeRevalidatePaths(blogPublishExtraPaths("hello-world"));
    assert.deepEqual(paths.sort(), [
      "/ar/blog",
      "/ar/blog/hello-world",
      "/en/blog",
      "/en/blog/hello-world",
      "/sitemap.xml",
    ]);
  });
});
