const ORIGIN = "http://127.0.0.1:5173";
const dubai = await (await fetch(`${ORIGIN}/ar/web-design-dubai`)).text();
const i = dubai.indexOf("تواصل الإمارات");
console.log("DUBAI BODY SNIPPET:");
console.log(dubai.slice(i, i + 260));

const home = await (await fetch(`${ORIGIN}/ar`)).text();
const hrefs = [...new Set([...home.matchAll(/href=["'](\/[^"']+)["']/g)].map((m) => m[1]))].filter(
  (h) => !h.startsWith("/assets") && !h.startsWith("/fonts") && !h.startsWith("/favicon") && !h.startsWith("/apple"),
);
const bad = [];
for (const href of hrefs) {
  const res = await fetch(`${ORIGIN}${href}`, { redirect: "manual" });
  if (res.status >= 300) bad.push(`${res.status} ${href} -> ${res.headers.get("location") || ""}`);
}
console.log("\nHOME INTERNAL HREFS", hrefs.length);
console.log("NON-200", bad.length);
for (const row of bad) console.log(row);

const sitemap = await (await fetch(`${ORIGIN}/sitemap.xml`)).text();
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
let pathMismatches = 0;
for (const loc of locs) {
  const path = loc.replace("https://www.top1markting.com", "");
  const html = await (await fetch(`${ORIGIN}${path}`)).text();
  const canonical = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i)?.[0]?.match(/href=["']([^"']+)["']/i)?.[1];
  const canonicalPath = canonical?.replace(/^https?:\/\/[^/]+/, "") ?? "";
  if (canonicalPath !== path) {
    pathMismatches += 1;
    console.log(`canonical path mismatch ${path} vs ${canonicalPath}`);
  }
}
console.log("\nCANONICAL PATH MISMATCHES", pathMismatches, "of", locs.length);
