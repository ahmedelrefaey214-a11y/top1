import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { resolvePublishedOrFallback } from "@/lib/seo/cms-loaders";

type Item = { slug: string; source: "cms" | "demo" };

const demo = (slug: string): Item | null =>
  ["web-apps", "web-design"].includes(slug) ? { slug, source: "demo" } : null;

const resolve = (list: () => Promise<Item[]>, slug: string) =>
  resolvePublishedOrFallback(list, (i) => i.slug === slug, () => demo(slug));

describe("resolvePublishedOrFallback", () => {
  const cmsUp = async (): Promise<Item[]> => [{ slug: "web-design", source: "cms" }];

  it("returns the published CMS record", async () => {
    assert.deepEqual(await resolve(cmsUp, "web-design"), { slug: "web-design", source: "cms" });
  });

  it("returns null (404) when the CMS answers and the slug is not published — even if demo content exists", async () => {
    assert.equal(await resolve(cmsUp, "web-apps"), null);
  });

  it("returns null for slugs that exist nowhere", async () => {
    assert.equal(await resolve(cmsUp, "does-not-exist"), null);
  });

  it("keeps the demo fallback when the CMS is unavailable", async () => {
    const cmsDown = async (): Promise<Item[]> => {
      throw new Error("timeout");
    };
    assert.deepEqual(await resolve(cmsDown, "web-apps"), { slug: "web-apps", source: "demo" });
    assert.equal(await resolve(cmsDown, "does-not-exist"), null);
  });

  it("keeps the demo fallback when the CMS returns no items at all (sitemap uses the same rule)", async () => {
    assert.deepEqual(await resolve(async () => [], "web-apps"), { slug: "web-apps", source: "demo" });
  });
});
