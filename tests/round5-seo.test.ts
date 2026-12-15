import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { hreflangPair } from "@/lib/i18n/locale-path";
import { hreflangLinksForPath } from "@/lib/seo";
import { absoluteSitemapUrl } from "@/lib/sitemap";
import { encodePublicPath } from "@/lib/seo/public-url";
import { lowercaseHreflangAttributes, normalizeSeoHtml } from "@/lib/seo/seo-html";
import { saLegacyTarget } from "@/lib/seo/sa-legacy-redirects";
import { publicServicePath } from "@/lib/seo/service-money-pages";
import { splitBidiRuns, isolateBidiInHtml } from "@/lib/bidi";
import { PERMANENT_REDIRECTS } from "@/lib/seo/permanent-redirects";

describe("hreflang and canonical form", () => {
  it("points x-default at the English URL and includes a self-reference", () => {
    const pair = hreflangPair("/ar/web-design-dubai");
    assert.equal(pair.ar, "/ar/web-design-dubai");
    assert.equal(pair.en, "/en/web-design-dubai");
    assert.equal(pair.xDefault, "/en/web-design-dubai");
    const links = hreflangLinksForPath("/en/web-design-dubai");
    assert.equal(links.length, 3);
    assert.ok(links.some((l) => l.hrefLang === "ar" && l.href.endsWith("/ar/web-design-dubai")));
    assert.ok(links.some((l) => l.hrefLang === "en" && l.href.endsWith("/en/web-design-dubai")));
    assert.ok(links.some((l) => l.hrefLang === "x-default" && l.href.endsWith("/en/web-design-dubai")));
  });

  it("keeps sitemap and hreflang URLs byte-identical", () => {
    const path = "/ar/web-design-dubai";
    assert.equal(absoluteSitemapUrl(path), `https://www.top1markting.com${encodePublicPath(path)}`);
  });

  it("lowercases hrefLang in HTML", () => {
    const html = `<html><head><link rel="alternate" hrefLang="ar" href="https://www.top1markting.com/ar"/></head></html>`;
    assert.match(lowercaseHreflangAttributes(html), /hreflang="ar"/);
    assert.doesNotMatch(lowercaseHreflangAttributes(html), /hrefLang=/);
  });

  it("injects hreflang when a 200 page shipped without tags", () => {
    const html = `<html><head><title>x</title></head><body></body></html>`;
    const next = normalizeSeoHtml(html, "/ar/web-design-dubai");
    assert.match(next, /hreflang="ar"/);
    assert.match(next, /hreflang="en"/);
    assert.match(next, /hreflang="x-default"/);
    assert.match(next, /\/en\/web-design-dubai/);
  });
});

describe("service URL shape and /sa redirects", () => {
  it("keeps sitemap service URLs and sends capability aliases to money pages", () => {
    assert.equal(publicServicePath("web-design"), "/web-design-saudi-arabia");
    assert.equal(publicServicePath("seo"), "/seo-services");
    assert.equal(publicServicePath("ecommerce-development"), "/ecommerce-development");
    assert.equal(publicServicePath("ui-ux"), "/services/ui-ux");
    assert.equal(publicServicePath("digital-solutions"), "/digital-marketing");
  });

  it("sends /sa/riyadh to the Riyadh landing, not a 404 stub", () => {
    assert.equal(saLegacyTarget("/sa/riyadh"), "/ar/web-design-riyadh");
    assert.equal(saLegacyTarget("/ar/sa/riyadh"), "/ar/web-design-riyadh");
    assert.equal(PERMANENT_REDIRECTS["/sa/riyadh"], "/ar/web-design-riyadh");
    assert.equal(PERMANENT_REDIRECTS["/ar/services/ecommerce-development"], "/ar/ecommerce-development");
  });
});

describe("bidi isolation", () => {
  it("keeps the UAE WhatsApp number in LTR order", () => {
    const parts = splitBidiRuns("تواصل على واتساب +971 50 766 2114 اليوم");
    const phone = parts.find((p) => p.ltr && p.text.includes("971"));
    assert.ok(phone);
    assert.equal(phone?.text.replace(/\s+/g, " ").trim(), "+971 50 766 2114");
    const html = isolateBidiInHtml("<p>واتساب +971 50 766 2114</p>");
    assert.match(html, /<bdi dir="ltr">\+971 50 766 2114<\/bdi>/);
  });
});
