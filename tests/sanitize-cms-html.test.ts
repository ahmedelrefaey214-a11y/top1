import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { sanitizeCmsHtml } from "@/lib/server/sanitize-cms-html";

const count = (html: string, re: RegExp) => (html.match(re) ?? []).length;

describe("sanitizeCmsHtml — Arabic body", () => {
  const input = `
    <h1>تصميم مواقع في دبي</h1>
    <p>نص <strong>عريض</strong> و<em>مائل</em> مع <a href="/ar/services/seo">رابط داخلي</a>.</p>
    <h2 id="why">لماذا نحن؟</h2>
    <ul><li>سرعة</li><li>أمان</li></ul>
    <figure class="blog-inline-image"><img src="https://firebasestorage.googleapis.com/x.webp" alt="صورة"><figcaption>وصف</figcaption></figure>
    <script>alert(1)</script>
    <p onclick="alert(1)">فقرة</p>
    <a href="javascript:alert(1)">خبيث</a>
    <iframe src="https://evil.example"></iframe>`;
  const out = sanitizeCmsHtml(input);

  it("removes every <h1> but keeps its text as a section heading", () => {
    assert.equal(count(out, /<h1[\s>]/gi), 0);
    assert.match(out, /<h2>تصميم مواقع في دبي<\/h2>/);
  });

  it("keeps legitimate formatting, links, ids, lists and figures", () => {
    assert.match(out, /<strong>عريض<\/strong>/);
    assert.match(out, /<em>مائل<\/em>/);
    assert.match(out, /<a href="\/ar\/services\/seo" rel="noopener noreferrer">رابط داخلي<\/a>/);
    assert.match(out, /<h2 id="why">لماذا نحن؟<\/h2>/);
    assert.match(out, /<ul><li>سرعة<\/li><li>أمان<\/li><\/ul>/);
    assert.match(out, /<figure class="blog-inline-image"><img src="https:\/\/firebasestorage\.googleapis\.com\/x\.webp" alt="صورة" \/><figcaption>وصف<\/figcaption><\/figure>/);
  });

  it("strips scripts, event handlers, javascript: URLs and iframes", () => {
    assert.equal(count(out, /<script/gi), 0);
    assert.doesNotMatch(out, /alert\(1\)/);
    assert.doesNotMatch(out, /\son\w+=/i);
    assert.doesNotMatch(out, /javascript:/i);
    assert.equal(count(out, /<iframe/gi), 0);
  });
});

describe("sanitizeCmsHtml — English body", () => {
  const input = `
    <h1 class="title">Custom Web Development in Dubai</h1>
    <p>Intro with <b>bold</b> and <a href="https://top1markting.com/en/blog" target="_blank">a link</a>.</p>
    <h1>Why choose us</h1>
    <h3>Speed</h3>
    <table><thead><tr><th>Plan</th></tr></thead><tbody><tr><td>Pro</td></tr></tbody></table>
    <img src="x" onerror="alert(1)">
    <style>body{display:none}</style>
    <a href="data:text/html;base64,PHNjcmlwdD4=">x</a>`;
  const out = sanitizeCmsHtml(input);

  it("demotes all body <h1> tags (multiple) to <h2>", () => {
    assert.equal(count(out, /<h1[\s>]/gi), 0);
    assert.equal(count(out, /<h2[\s>]/gi), 2);
    assert.match(out, /<h2 class="title">Custom Web Development in Dubai<\/h2>/);
    assert.match(out, /<h2>Why choose us<\/h2>/);
  });

  it("keeps formatting, headings and tables", () => {
    assert.match(out, /<b>bold<\/b>/);
    assert.match(out, /<h3>Speed<\/h3>/);
    assert.match(out, /<table><thead><tr><th>Plan<\/th><\/tr><\/thead><tbody><tr><td>Pro<\/td><\/tr><\/tbody><\/table>/);
    assert.match(out, /<a href="\/en\/blog" target="_blank" rel="noopener noreferrer">a link<\/a>/);
  });

  it("strips event handlers, style blocks and data: links", () => {
    assert.doesNotMatch(out, /onerror/i);
    assert.equal(count(out, /<style/gi), 0);
    assert.doesNotMatch(out, /data:text/i);
  });

  it("returns an empty string for empty input", () => {
    assert.equal(sanitizeCmsHtml(""), "");
  });
});
