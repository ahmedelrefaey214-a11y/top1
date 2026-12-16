import { readFileSync } from "node:fs";

const path = process.argv[2];
const h = readFileSync(path, "utf8");
console.log("file", path, "len", h.length);
console.log("index", (h.match(/\/assets\/index-[^"']+\.js/) || [])[0]);
console.log("h1", (h.match(/<h1[^>]*>[\s\S]*?<\/h1>/i) || ["none"])[0].replace(/\s+/g, " ").slice(0, 180));
console.log("canonical", (h.match(/rel="canonical"[^>]*href="([^"]+)"/) || [])[1]);
console.log("has seo copy", /تصميم مواقع/.test(h) || /خدمات SEO/.test(h));
console.log("json-ld", (h.match(/application\/ld\+json/g) || []).length);
console.log("preloads", [...h.matchAll(/rel="preload"[^>]*/g)].map((m) => m[0]));
