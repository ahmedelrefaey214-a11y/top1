const ORIGIN = "https://www.top1markting.com";

async function fetchText(url, opts = {}) {
  const res = await fetch(url, { redirect: "manual", ...opts });
  const text = await res.text();
  return { status: res.status, headers: res.headers, text, url };
}

function tags(html, re) {
  return [...html.matchAll(re)].map((m) => m[0]);
}

function hrefLangs(html) {
  return [...html.matchAll(/<link\b[^>]*rel=["']alternate["'][^>]*>/gi)].map((m) => m[0]);
}

function canonicalOf(html) {
  const m = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i);
  if (!m) return null;
  const href = m[0].match(/href=["']([^"']+)["']/i);
  return href?.[1] ?? null;
}

const sitemap = await fetchText(`${ORIGIN}/sitemap.xml`);
const locs = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const lastmods = [...sitemap.text.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
const lastmodCounts = {};
for (const d of lastmods) lastmodCounts[d] = (lastmodCounts[d] || 0) + 1;

console.log("SITEMAP status", sitemap.status, "urls", locs.length, "lastmods", lastmods.length);
console.log("SITEMAP lastmod histogram", JSON.stringify(lastmodCounts, null, 2));
console.log("SITEMAP sample lastmods", locs.slice(0, 5).map((u, i) => `${u} ${lastmods[i] || "-"}`).join("\n"));

const serviceish = locs.filter((u) =>
  /\/(services\/|ecommerce-development|digital-marketing|web-design|seo-)/.test(u),
);
console.log("\nSERVICE/LANDING URLS IN SITEMAP:");
for (const u of serviceish) console.log(u);

const probePaths = [
  "/sa/riyadh",
  "/sa",
  "/ar/sa/riyadh",
  "/ar/services/web-design",
  "/ar/services/seo",
  "/ar/services/ui-ux",
  "/ar/services/ecommerce-development",
  "/ar/ecommerce-development",
  "/ar/digital-marketing",
  "/ar/services/digital-solutions",
  "/en/services/ui-ux",
  "/en/ecommerce-development",
  "/en/digital-marketing",
  "/sitemap.xm",
  "/sitemap[.]xml.ts",
];

console.log("\nREDIRECT/STATUS PROBES:");
for (const path of probePaths) {
  const res = await fetch(`${ORIGIN}${path}`, { redirect: "manual" });
  const loc = res.headers.get("location");
  console.log(`${res.status}\t${path}\t${loc || ""}`);
}

const dubaiAr = await fetchText(`${ORIGIN}/ar/web-design-dubai`);
const dubaiEn = await fetchText(`${ORIGIN}/en/web-design-dubai`);
console.log("\nDUBAI AR hreflang/canonical:");
console.log("canonical", canonicalOf(dubaiAr.text));
console.log("hreflang-attr count", (dubaiAr.text.match(/hreflang=/gi) || []).length);
console.log("hrefLang-attr count", (dubaiAr.text.match(/hrefLang=/g) || []).length);
console.log(hrefLangs(dubaiAr.text).join("\n"));
console.log("\nDUBAI EN:");
console.log("canonical", canonicalOf(dubaiEn.text));
console.log(hrefLangs(dubaiEn.text).join("\n"));

const home = await fetchText(`${ORIGIN}/ar`);
const homeHrefs = [...home.text.matchAll(/href=["']([^"']+)["']/g)].map((m) => m[1]);
const serviceCardHrefs = homeHrefs.filter((h) => /services\/(web-design|seo|ui-ux|ecommerce)/.test(h));
console.log("\nHOME service-related hrefs:", [...new Set(serviceCardHrefs)].join(", "));
console.log("HOME lang pills EN/ع present", /lang-switch/.test(home.text), home.text.includes(">EN<"), home.text.includes(">ع<"));

const settings = await fetchText(`${ORIGIN}/api/cms/settings`);
console.log("\nCMS settings status", settings.status, settings.text.slice(0, 500));
try {
  const json = JSON.parse(settings.text);
  console.log("integrations", JSON.stringify(json.integrations || json?.data?.integrations || json));
} catch {
  console.log("settings not json");
}

const qassim = locs.find((u) => u.includes("/ar/blog/") && /qassim|قصيم/i.test(decodeURIComponent(u)));
console.log("\nQASSIM CANDIDATE", qassim || "(none)");
if (qassim) {
  const page = await fetchText(qassim);
  const dm = page.text.match(/"dateModified"\s*:\s*"([^"]+)"/);
  console.log("dateModified", dm?.[1]);
}
