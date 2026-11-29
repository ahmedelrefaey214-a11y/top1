import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isMediaPath, mediaSrcSet, mediaVariant } from "../src/lib/cms/media-srcset.ts";

describe("media-srcset helpers", () => {
  it("detects /media/ paths", () => {
    assert.equal(isMediaPath("/media/933e529c65864032983cda"), true);
    assert.equal(isMediaPath("/logo.png"), false);
  });

  it("falls back to original /media path without runtime transforms", () => {
    assert.equal(
      mediaVariant("/media/933e529c65864032983cda", 800, "webp"),
      "/media/933e529c65864032983cda",
    );
    assert.equal(
      mediaSrcSet("/media/abc", [640, 800], "avif"),
      "/media/abc 640w, /media/abc 800w",
    );
  });
});
