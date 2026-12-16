import { readFileSync } from "node:fs";

for (const path of process.argv.slice(2)) {
  const h = readFileSync(path, "utf8");
  const scripts = [...h.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)].map((m) => m[0]);
  const inline = scripts.filter((s) => !/\bsrc=/i.test(s));
  const jsonld = inline.filter((s) => /application\/ld\+json/i.test(s));
  const other = inline.filter((s) => !/application\/ld\+json/i.test(s));
  const bytes = (arr) => arr.reduce((s, x) => s + x.length, 0);
  console.log("\n", path);
  console.log("html", h.length);
  console.log("scripts", scripts.length, "inline", inline.length);
  console.log("jsonld bytes", bytes(jsonld), "count", jsonld.length);
  console.log("other inline bytes", bytes(other), "count", other.length);
  other
    .map((s, i) => ({ i, len: s.length, head: s.replace(/\s+/g, " ").slice(0, 120) }))
    .sort((a, b) => b.len - a.len)
    .slice(0, 8)
    .forEach((x) => console.log(" inline", x.len, x.head));
}
