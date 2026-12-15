import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { plainTextFromCms, stripMarkdownArtifacts } from "../src/lib/seo/blog-utils.ts";
import { preferredServiceSlug, serviceSlugCandidates } from "../src/lib/seo/service-slug-aliases.ts";
import { PERMANENT_REDIRECTS } from "../src/lib/seo/permanent-redirects.ts";

describe("plainTextFromCms / markdown cleanup", () => {
  it("removes raw ** markers while keeping Arabic words", () => {
    const raw =
      "قمنا بتصميم وتطوير موقع **خبراء القص والتخريم**، المتخصص في تقديم خدمات قص وتخريم الخرسانة.";
    assert.equal(plainTextFromCms(raw).includes("**"), false);
    assert.match(plainTextFromCms(raw), /خبراء القص والتخريم/);
  });

  it("strips HTML then markdown leftovers", () => {
    assert.equal(
      plainTextFromCms("<p>موقع <strong>الفرسان</strong> و**كلادينج**</p>"),
      "موقع الفرسان وكلادينج",
    );
  });

  it("stripMarkdownArtifacts is idempotent on clean text", () => {
    assert.equal(stripMarkdownArtifacts("نص نظيف بدون تنسيق"), "نص نظيف بدون تنسيق");
  });
});

describe("legacy service slug aliases", () => {
  it("maps web-apps to the web-design canonical group", () => {
    assert.equal(preferredServiceSlug("web-apps"), "web-design");
    assert.ok(serviceSlugCandidates("web-apps").includes("web-design-development"));
  });

  it("maps ecommerce to ecommerce-development", () => {
    assert.equal(preferredServiceSlug("ecommerce"), "ecommerce-development");
    assert.ok(serviceSlugCandidates("ecommerce").includes("ecommerce-development"));
  });
});

describe("permanent redirects for dead service paths", () => {
  it("redirects web-apps and ecommerce legacy paths", () => {
    assert.equal(PERMANENT_REDIRECTS["/services/web-apps"], "/ar/web-design-saudi-arabia");
    assert.equal(PERMANENT_REDIRECTS["/ar/services/web-apps"], "/ar/web-design-saudi-arabia");
    assert.equal(PERMANENT_REDIRECTS["/en/services/web-apps"], "/en/web-design-saudi-arabia");
    assert.equal(PERMANENT_REDIRECTS["/services/ecommerce"], "/ar/ecommerce-development");
    assert.equal(PERMANENT_REDIRECTS["/ar/services/ecommerce"], "/ar/ecommerce-development");
    assert.equal(
      PERMANENT_REDIRECTS["/ar/services/ecommerce-development"],
      "/ar/ecommerce-development",
    );
  });
});
