/**
 * Crawl every sitemap URL and record status, title, and h1.
 * Usage: node scripts/crawl-sitemap-baseline.mjs <out.json>
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const OUT = resolve(process.cwd(), process.argv[2] || "reports/sitemap-baseline.json");
const SITEMAP = process.env.SITEMAP_URL || "https://www.top1markting.com/sitemap.xml";
const CONCURRENCY = 6;

function decode(html) {
  return html
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function pick(html, re) {
  const match = html.match(re);
  return match ? decode(match[1].replace(/<[^>]+>/g, " ")) : "";
}

async function fetchText(url) {
  const res = await fetch(url, { redirect: "manual", headers: { "user-agent": "top1-baseline-audit" } });
  const body = await res.text();
  return { status: res.status, location: res.headers.get("location") || "", body };
}

const sitemap = await fetchText(SITEMAP);
if (sitemap.status !== 200) throw new Error(`sitemap ${sitemap.status}`);
const crawlOrigin = (process.env.CRAWL_ORIGIN || "").replace(/\/$/, "");
const urls = [...sitemap.body.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map((m) => {
  const loc = m[1].trim();
  if (!crawlOrigin) return loc;
  return loc.replace(/^https?:\/\/[^/]+/i, crawlOrigin);
});

const rows = new Array(urls.length);
let next = 0;
async function worker() {
  while (next < urls.length) {
    const index = next++;
    const url = urls[index];
    try {
      const page = await fetchText(url);
      rows[index] = {
        url,
        status: page.status,
        location: page.location,
        title: pick(page.body, /<title[^>]*>([\s\S]*?)<\/title>/i),
        h1: pick(page.body, /<h1[^>]*>([\s\S]*?)<\/h1>/i),
      };
    } catch (error) {
      rows[index] = {
        url,
        status: 0,
        location: "",
        title: "",
        h1: "",
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
mkdirSync(dirname(OUT), { recursive: true });
const summary = {
  crawledAt: new Date().toISOString(),
  sitemap: SITEMAP,
  count: rows.length,
  statusCounts: rows.reduce((acc, row) => {
    acc[row.status] = (acc[row.status] || 0) + 1;
    return acc;
  }, {}),
  rows,
};
writeFileSync(OUT, `${JSON.stringify(summary, null, 2)}\n`);
console.log(`urls=${rows.length} out=${OUT}`);
console.log(JSON.stringify(summary.statusCounts));
