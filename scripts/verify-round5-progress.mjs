import { writeFileSync } from "node:fs";

const ORIGIN = "http://127.0.0.1:5173";
const out = [];
const log = (line) => {
  out.push(line);
  console.log(line);
};

async function get(path, redirect = "manual") {
  const res = await fetch(`${ORIGIN}${path}`, { redirect, signal: AbortSignal.timeout(20000) });
  const text = await res.text();
  return { status: res.status, location: res.headers.get("location"), text, url: res.url };
}

function canonicalOf(html) {
  return html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i)?.[0]?.match(/href=["']([^"']+)["']/i)?.[1] ?? null;
}

const sitemap = await get("/sitemap.xml");
const locs = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
log(`sitemap ${sitemap.status} urls ${locs.length}`);
const mismatches = [];
for (let i = 0; i < locs.length; i += 1) {
  const loc = locs[i];
  const path = loc.replace("https://www.top1markting.com", "") || "/";
  const page = await get(path);
  const canonical = canonicalOf(page.text);
  if (page.status !== 200 || canonical !== loc) {
    mismatches.push(`${path} status=${page.status} sitemap=${loc} canonical=${canonical}`);
  }
  if ((i + 1) % 40 === 0) log(`canonical checked ${i + 1}/${locs.length}`);
}
log(`mismatches ${mismatches.length}`);
for (const row of mismatches) log(row);

const blogLocs = locs.filter((u) => /\/ar\/blog\/.+/.test(u));
const cityPages = [
  "/ar/web-design-riyadh",
  "/ar/web-design-jeddah",
  "/ar/web-design-dammam",
  "/ar/web-design-khobar",
  "/ar/web-design-qassim",
  "/ar/web-design-buraidah",
  "/ar/web-design-dubai",
  "/ar/web-design-abu-dhabi",
  "/ar/web-design-sharjah",
  "/ar/web-design-saudi-arabia",
  "/ar/seo-riyadh",
  "/ar/seo-qassim",
  "/ar/seo-buraidah",
  "/ar/seo-dubai",
  "/ar/seo-abu-dhabi",
];
const inbound = Object.fromEntries(cityPages.map((p) => [p, 0]));
for (const loc of blogLocs) {
  const path = loc.replace("https://www.top1markting.com", "");
  const page = await get(path);
  for (const city of cityPages) {
    if (page.text.includes(`href="${city}"`)) inbound[city] += 1;
  }
}
log(`blog posts ${blogLocs.length}`);
for (const [city, count] of Object.entries(inbound)) log(`${count}\t${city}`);

const lastmodByPath = {};
for (const block of sitemap.text.split("<url>").slice(1)) {
  const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
  const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
  if (loc) lastmodByPath[loc.replace("https://www.top1markting.com", "")] = lastmod;
}
log(`unique lastmod ${new Set(Object.values(lastmodByPath)).size}`);
const samples = [
  "/ar/blog/supermarket-website-design-qassim",
  "/ar/blog/seo-company-riyadh",
  "/ar/blog/web-design-dubai",
  "/ar/blog/seo-services-jeddah",
  "/ar/blog/seo-company-qassim-buraidah",
];
for (const path of samples) {
  const page = await get(path);
  const dm = page.text.match(/"dateModified"\s*:\s*"([^"]+)"/)?.[1];
  log(`${path}`);
  log(`  lastmod=${lastmodByPath[path]}`);
  log(`  dateModified=${dm}`);
  log(`  match=${lastmodByPath[path] === dm}`);
}

writeFileSync("reports/round5-verify.txt", out.join("\n"));
