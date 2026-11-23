import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isMediaPath, mediaSrcSet, mediaVariant } from "../src/lib/cms/media-srcset.ts";

describe("media-srcset helpers", () => {
  it("detects /media/ paths", () => {
    assert.equal(isMediaPath("/media/933e529c65864032983cda"), true);
    assert.equal(isMediaPath("/logo.png"), false);
  });

  it("builds width+format variants", () => {
    assert.equal(
      mediaVariant("/media/933e529c65864032983cda", 800, "webp"),
      "/media/933e529c65864032983cda?w=800&fm=webp",
    );
    assert.match(
      mediaSrcSet("/media/abc", [640, 800], "avif"),
      /w=640&fm=avif 640w.*w=800&fm=avif 800w/,
    );
  });
});
