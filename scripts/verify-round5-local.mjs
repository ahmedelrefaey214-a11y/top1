const ORIGIN = process.env.VERIFY_ORIGIN || "http://127.0.0.1:5173";

async function get(path, redirect = "manual") {
  const res = await fetch(`${ORIGIN}${path}`, { redirect });
  const text = await res.text();
  return { status: res.status, location: res.headers.get("location"), text, headers: res.headers };
}

function canonicalOf(html) {
  return html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i)?.[0]?.match(/href=["']([^"']+)["']/i)?.[1] ?? null;
}

function hreflangTags(html) {
  return [...html.matchAll(/<link\b[^>]*rel=["']alternate["'][^>]*>/gi)].map((m) => m[0]);
}

console.log("ORIGIN", ORIGIN);

const dubaiAr = await get("/ar/web-design-dubai");
const dubaiEn = await get("/en/web-design-dubai");
console.log("\n=== 1 hreflang ===");
console.log("AR status", dubaiAr.status);
console.log(hreflangTags(dubaiAr.text).join("\n"));
console.log("EN status", dubaiEn.status);
console.log(hreflangTags(dubaiEn.text).join("\n"));
console.log("lowercase hreflang AR", /hreflang=/.test(dubaiAr.text), "camel hrefLang", /hrefLang=/.test(dubaiAr.text));

const sitemap = await get("/sitemap.xml");
const locs = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log("\n=== 2 canonical vs sitemap ===");
console.log("sitemap status", sitemap.status, "urls", locs.length);
const mismatches = [];
for (const loc of locs) {
  const path = loc.replace("https://www.top1markting.com", "");
  const page = await get(path || "/");
  if (page.status !== 200) {
    mismatches.push(`status ${page.status} ${path} loc=${page.location || ""}`);
    continue;
  }
  const canonical = canonicalOf(page.text);
  const expected = loc;
  if (canonical !== expected) mismatches.push(`${path}\n  sitemap=${expected}\n  canonical=${canonical}`);
}
console.log("mismatches", mismatches.length);
for (const row of mismatches.slice(0, 30)) console.log(row);

const home = await get("/ar");
const homeHrefs = [...new Set([...home.text.matchAll(/href=["']([^"']+)["']/g)].map((m) => m[1]))];
console.log("\n=== 3/4 home links ===");
console.log(
  "service cards",
  homeHrefs.filter((h) => /web-design-saudi-arabia|seo-services|ecommerce-development|services\/ui-ux|services\/web-design|services\/seo/.test(h)),
);
console.log("footer cities", {
  riyadh: home.text.includes("/ar/web-design-riyadh"),
  jeddah: home.text.includes("/ar/web-design-jeddah"),
  dubai: home.text.includes("/ar/web-design-dubai"),
  seoRiyadh: home.text.includes("/ar/seo-riyadh"),
  seoDubai: home.text.includes("/ar/seo-dubai"),
});
console.log("lang switch", {
  enPill: />EN</.test(home.text),
  arPill: />ع</.test(home.text),
  hrefEn: /href=["']\/en["']/.test(home.text),
});

const blogLocs = locs.filter((u) => u.includes("/ar/blog/") && !u.endsWith("/ar/blog"));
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
    if (page.text.includes(`href="${city}"`) || page.text.includes(`href='${city}'`)) inbound[city] += 1;
  }
}
console.log("\n=== 3 blog posts linking to city pages ===");
for (const [city, count] of Object.entries(inbound)) console.log(`${count}\t${city}`);

console.log("\n=== 5 redirects ===");
const rules = [
  "/sa/riyadh",
  "/ar/sa/riyadh",
  "/sa/jeddah",
  "/sa/dubai",
  "/sa/qassim",
  "/sa/dammam",
  "/sa/khobar",
  "/sa/abu-dhabi",
  "/sa/sharjah",
  "/sa/buraidah",
  "/ar/services/web-design",
  "/ar/services/seo",
  "/ar/services/ecommerce-development",
];
for (const path of rules) {
  const first = await get(path, "manual");
  const followed = await fetch(`${ORIGIN}${path}`, { redirect: "follow" });
  console.log(`${path} first=${first.status} loc=${first.location || ""} final=${followed.status} url=${followed.url}`);
}

console.log("\n=== 6 lastmod vs dateModified ===");
const lastmodByPath = {};
for (const block of sitemap.text.split("<url>").slice(1)) {
  const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
  const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
  if (loc) lastmodByPath[loc.replace("https://www.top1markting.com", "")] = lastmod;
}
const samplePosts = blogLocs.slice(0, 5).map((u) => u.replace("https://www.top1markting.com", ""));
for (const path of samplePosts) {
  const page = await get(path);
  const dm = page.text.match(/"dateModified"\s*:\s*"([^"]+)"/)?.[1];
  console.log(`${path}\n  lastmod=${lastmodByPath[path]}\n  dateModified=${dm}\n  match=${lastmodByPath[path] === dm}`);
}

console.log("\n=== 8 dubai phone markup ===");
const phoneSnippet = dubaiAr.text.match(/واتساب[\s\S]{0,80}2114/)?.[0] ?? "";
console.log(phoneSnippet);
console.log("bdi count", (dubaiAr.text.match(/<bdi\b/gi) || []).length);

console.log("\n=== sitemap only xml ===");
for (const path of ["/sitemap.xml", "/sitemap.xm", "/robots.txt"]) {
  const res = await get(path);
  console.log(path, res.status, res.location || "");
}
