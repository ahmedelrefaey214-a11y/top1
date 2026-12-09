import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = ".vercel/output/static/assets";
const idx = readdirSync(dir).find((f) => f.startsWith("index-") && f.endsWith(".js"));
const b = readFileSync(join(dir, idx), "utf8");
console.log("index", idx, "KB", (b.length / 1024).toFixed(1));
console.log("static from seo-overlays?", /from\s*["']\.\/seo-overlays-/.test(b));
console.log("mentions seo-overlays string?", b.includes("seo-overlays"));
console.log("refs", [...new Set(b.match(/seo-overlays-[A-Za-z0-9_-]+/g) || [])]);
const shell = readdirSync(dir).find((f) => f.startsWith("app-shell-") && f.endsWith(".js"));
const sb = readFileSync(join(dir, shell), "utf8");
console.log("app-shell static seo?", /from\s*["']\.\/seo-overlays-/.test(sb), "KB", (sb.length / 1024).toFixed(1));
