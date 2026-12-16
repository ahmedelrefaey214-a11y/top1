const ORIGIN = process.env.VERIFY_ORIGIN || "http://127.0.0.1:5173";

async function get(path, redirect = "manual") {
  const res = await fetch(`${ORIGIN}${path}`, { redirect });
  const text = await res.text();
  return { status: res.status, location: res.headers.get("location"), text, url: res.url };
}

function tags(html) {
  return [...html.matchAll(/<link\b[^>]*(?:rel=["']canonical["']|hreflang=)[^>]*>/gi)].map((m) => m[0]);
}

function canonicalOf(html) {
  return html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i)?.[0]?.match(/href=["']([^"']+)["']/i)?.[1] ?? null;
}

const dubaiAr = await get("/ar/web-design-dubai");
const dubaiEn = await get("/en/web-design-dubai");
console.log("=== 1 hreflang ===");
console.log("AR", dubaiAr.status);
console.log(tags(dubaiAr.text).join("\n"));
console.log("EN", dubaiEn.status);
console.log(tags(dubaiEn.text).join("\n"));

const sitemap = await get("/sitemap.xml");
const locs = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log("\n=== 2 canonical vs sitemap ===");
console.log("sitemap", sitemap.status, "urls", locs.length);
const mismatches = [];
for (const loc of locs) {
  const path = loc.replace("https://www.top1markting.com", "") || "/";
  const page = await get(path);
  if (page.status !== 200) {
    mismatches.push(`status ${page.status} ${path}`);
    continue;
  }
  const canonical = canonicalOf(page.text);
  if (canonical !== loc) mismatches.push(`${path} sitemap=${loc} canonical=${canonical}`);
}
console.log("mismatches", mismatches.length);
for (const row of mismatches) console.log(row);

const home = await get("/ar");
const cardHrefs = [...home.text.matchAll(/href=["']([^"']+)["']/g)]
  .map((m) => m[1])
  .filter((h) => /web-design-saudi-arabia|ecommerce-development|seo-services|services\/ui-ux|services\/web-design|services\/seo/.test(h));
console.log("\n=== 4 home service card hrefs ===");
console.log([...new Set(cardHrefs)].join("\n"));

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
    if (page.text.includes(`href="${city}"`) || page.text.includes(`href='${city}'`)) inbound[city] += 1;
  }
}
console.log("\n=== 3 blog posts linking to city pages ===");
console.log("blog posts", blogLocs.length);
for (const [city, count] of Object.entries(inbound)) console.log(`${count}\t${city}`);

const rules = [
  "/sa",
  "/sa/riyadh",
  "/ar/sa/riyadh",
  "/sa/jeddah",
  "/sa/dammam",
  "/sa/khobar",
  "/sa/qassim",
  "/sa/buraidah",
  "/sa/dubai",
  "/sa/abu-dhabi",
  "/sa/sharjah",
  "/ar/services/web-design",
  "/ar/services/seo",
  "/ar/services/ecommerce-development",
  "/en/services/ecommerce-development",
  "/en/services/web-design",
  "/en/services/seo",
];
console.log("\n=== 5 redirects ===");
for (const path of rules) {
  const first = await get(path, "manual");
  const followed = await fetch(`${ORIGIN}${path}`, { redirect: "follow" });
  const hops = first.status >= 300 && first.status < 400 ? 1 : 0;
  console.log(`${path} first=${first.status} loc=${first.location || ""} final=${followed.status} finalUrl=${followed.url} hops=${hops}`);
}

const lastmodByPath = {};
for (const block of sitemap.text.split("<url>").slice(1)) {
  const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
  const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
  if (loc) lastmodByPath[loc.replace("https://www.top1markting.com", "")] = lastmod;
}
const uniqueLastmods = [...new Set(Object.values(lastmodByPath))];
console.log("\n=== 6 lastmod vs dateModified ===");
console.log("unique lastmod values", uniqueLastmods.length);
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
  console.log(`${path}`);
  console.log(`  lastmod=${lastmodByPath[path]}`);
  console.log(`  dateModified=${dm}`);
  console.log(`  match=${lastmodByPath[path] === dm}`);
}

console.log("\n=== 8 dubai phone ===");
const idx = dubaiAr.text.indexOf("+971 50 766 2114");
console.log(dubaiAr.text.slice(Math.max(0, idx - 40), idx + 40));

const enHome = await get("/en");
console.log("\n=== 9 language pills ===");
console.log("AR EN pill", />EN</.test(home.text), "AR ع pill", />ع</.test(home.text), "switch href", home.text.match(/class="lang-switch[^"]*"[^>]*href="([^"]+)"|href="([^"]+)"[^>]*class="lang-switch/)?.[0]);
console.log("EN EN pill", />EN</.test(enHome.text), "EN ع pill", />ع</.test(enHome.text));
const arSwitch = home.text.match(/<a[^>]*class="[^"]*lang-switch[^"]*"[^>]*>[\s\S]*?<\/a>/)?.[0];
const enSwitch = enHome.text.match(/<a[^>]*class="[^"]*lang-switch[^"]*"[^>]*>[\s\S]*?<\/a>/)?.[0];
console.log("AR switch", arSwitch);
console.log("EN switch", enSwitch);
