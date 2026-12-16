import { readFileSync } from "node:fs";
const h = readFileSync("reports/lighthouse/_live-now.html", "utf8");
const needles = [
  "hero-studio",
  "home-marquee",
  "أعمالنا",
  "site-header",
  "wa.me",
  "<footer",
  "skeleton-block",
  "aria-busy",
  "خدماتنا",
];
for (const n of needles) console.log(n, h.includes(n));
console.log("img count", (h.match(/<img\b/gi) || []).length);
console.log("section count", (h.match(/<section\b/gi) || []).length);
console.log("a count", (h.match(/<a\b/gi) || []).length);
