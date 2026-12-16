import { readFileSync, existsSync } from "node:fs";

const path = process.argv[2] || "reports/lighthouse/_live-now.html";
if (!existsSync(path)) {
  console.error("missing", path);
  process.exit(1);
}
const h = readFileSync(path, "utf8");
console.log("len", h.length);
console.log("index", (h.match(/\/assets\/index-[^"']+\.js/) || [])[0]);
const links = [...h.matchAll(/<link[^>]+rel=["']preload["'][^>]*>/gi)].map((m) => m[0]);
console.log("preload count", links.length);
for (const x of links) console.log(x);
const heroImg = [...h.matchAll(/<img[^>]+>/gi)].find((m) => /hero/i.test(m[0]));
if (heroImg) console.log("hero img", heroImg[0].slice(0, 400));
