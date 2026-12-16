const ORIGIN = process.env.VERIFY_ORIGIN || "http://127.0.0.1:5173";

async function get(path, redirect = "manual") {
  const res = await fetch(`${ORIGIN}${path}`, { redirect });
  const text = await res.text();
  return { status: res.status, location: res.headers.get("location"), text };
}

const sitemap = await get("/sitemap.xml");
const lastmodByPath = {};
for (const block of sitemap.text.split("<url>").slice(1)) {
  const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
  const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
  if (loc) lastmodByPath[loc.replace("https://www.top1markting.com", "")] = lastmod;
}

const samplePosts = [
  "/ar/blog/supermarket-website-design-qassim",
  "/ar/blog/seo-company-riyadh",
  "/ar/blog/web-design-dubai",
  "/ar/blog/seo-services-jeddah",
  "/ar/blog/seo-company-qassim-buraidah",
];
console.log("=== 6 lastmod vs dateModified ===");
for (const path of samplePosts) {
  const page = await get(path);
  const dm = page.text.match(/"dateModified"\s*:\s*"([^"]+)"/)?.[1];
  console.log(`${path} status=${page.status}`);
  console.log(`  lastmod=${lastmodByPath[path]}`);
  console.log(`  dateModified=${dm}`);
  console.log(`  match=${lastmodByPath[path] === dm}`);
}

console.log("\n=== 5 redirects ===");
const rules = [
  "/sa/riyadh",
  "/ar/sa/riyadh",
  "/sa/jeddah",
  "/ar/sa/jeddah",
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
  "/en/services/ecommerce-development",
];
for (const path of rules) {
  const first = await get(path, "manual");
  const followed = await fetch(`${ORIGIN}${path}`, { redirect: "follow" });
  console.log(`${path} first=${first.status} loc=${first.location || ""} hopsFinal=${followed.status} finalUrl=${followed.url}`);
}

const dubai = await get("/ar/web-design-dubai");
console.log("\n=== 8 dubai phone ===");
const idx = dubai.text.indexOf("+971");
console.log(dubai.text.slice(Math.max(0, idx - 80), idx + 80));
console.log("bdi", (dubai.text.match(/<bdi\b/gi) || []).length);

const enHome = await get("/en");
console.log("\n=== 9 EN header switch ===");
console.log("EN pill", />EN</.test(enHome.text), "AR pill", />ع</.test(enHome.text), "href /ar", /href=["']\/ar["']/.test(enHome.text));

const blog = await get("/ar/blog/web-design-dubai");
console.log("\n=== blog contextual links ===");
const hrefs = [...blog.text.matchAll(/href=["']([^"']+)["']/g)].map((m) => m[1]);
console.log(
  [...new Set(hrefs.filter((h) => /web-design|seo-|ecommerce|digital-marketing|services\/ui-ux|blog\//.test(h)))].join("\n"),
);
