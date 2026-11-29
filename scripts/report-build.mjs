/**
 * Summarize Vite/Nitro build: route rules, asset sizes, optimized-media sizes.
 * Usage: node scripts/report-build.mjs
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function walkFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(p, out);
    else out.push(p);
  }
  return out;
}

function kb(n) {
  return `${(n / 1024).toFixed(1)} KB`;
}

function summarizeDir(dir, { ext = null, limit = 15 } = {}) {
  const files = walkFiles(dir)
    .filter((f) => (ext ? f.toLowerCase().endsWith(ext) : true))
    .map((f) => ({ path: f.replace(ROOT + "\\", "").replace(ROOT + "/", ""), size: statSync(f).size }))
    .sort((a, b) => b.size - a.size);
  const total = files.reduce((s, f) => s + f.size, 0);
  return { count: files.length, total, top: files.slice(0, limit) };
}

const client = resolve(ROOT, ".output", "public");
const server = resolve(ROOT, ".output", "server");
const optMedia = resolve(ROOT, "public", "optimized-media");
const publicDir = resolve(ROOT, "public");

const report = {
  generatedAt: new Date().toISOString(),
  outputExists: existsSync(resolve(ROOT, ".output")),
  clientAssets: summarizeDir(client),
  jsAssets: summarizeDir(client, { ext: ".js" }),
  cssAssets: summarizeDir(client, { ext: ".css" }),
  publicImages: {
    webp: summarizeDir(publicDir, { ext: ".webp" }),
    png: summarizeDir(publicDir, { ext: ".png" }),
    jpg: summarizeDir(publicDir, { ext: ".jpg" }),
  },
  optimizedMedia: summarizeDir(optMedia),
  serverBundle: existsSync(server)
    ? summarizeDir(server, { ext: ".mjs", limit: 10 })
    : null,
};

// Nitro/Vercel route hints from vite.config + built nitro.json when present
const vitePath = resolve(ROOT, "vite.config.ts");
let routeHints = { contentIsr: [], longIsr: [], dynamic: [], byExpiration: {} };
if (existsSync(vitePath)) {
  const text = readFileSync(vitePath, "utf8");
  for (const m of text.matchAll(/"(\/[^"]+)"\s*:\s*\{\s*isr:\s*false/g)) {
    routeHints.dynamic.push(m[1]);
  }
  // contentIsr / longIsr variable references in vite.config
  for (const m of text.matchAll(/"(\/[^"]+)"\s*:\s*\{\s*isr:\s*contentIsr\s*\}/g)) {
    routeHints.contentIsr.push(m[1]);
  }
  for (const m of text.matchAll(/"(\/[^"]+)"\s*:\s*\{\s*isr:\s*longIsr\s*\}/g)) {
    routeHints.longIsr.push(m[1]);
  }
}
const nitroJson = resolve(ROOT, ".vercel", "output", "nitro.json");
if (existsSync(nitroJson)) {
  try {
    const nitro = JSON.parse(readFileSync(nitroJson, "utf8"));
    const rules = nitro?.config?.routeRules || nitro?.routeRules || {};
    for (const [route, rule] of Object.entries(rules)) {
      if (!rule || typeof rule !== "object") continue;
      if (rule.isr === false) {
        if (!routeHints.dynamic.includes(route)) routeHints.dynamic.push(route);
        continue;
      }
      const exp =
        typeof rule.isr === "object" && rule.isr && "expiration" in rule.isr
          ? rule.isr.expiration
          : typeof rule.isr === "number"
            ? rule.isr
            : null;
      if (exp != null) {
        const key = String(exp);
        routeHints.byExpiration[key] = routeHints.byExpiration[key] || [];
        routeHints.byExpiration[key].push(route);
      }
    }
  } catch {
    /* ignore */
  }
}
report.routeHints = routeHints;
report.isrTtlSeconds = { content: 21600, long: 86400 };

const manifestPath = resolve(optMedia, "manifest.json");
if (existsSync(manifestPath)) {
  const man = JSON.parse(readFileSync(manifestPath, "utf8"));
  report.optimizedMediaManifest = {
    generatedAt: man.generatedAt,
    count: Object.keys(man.items || {}).length,
    widths: man.widths,
  };
}

console.log(JSON.stringify(report, null, 2));
console.log("\n--- summary ---");
console.log(
  `client assets: ${report.clientAssets.count} files / ${kb(report.clientAssets.total)}`,
);
console.log(`JS: ${report.jsAssets.count} / ${kb(report.jsAssets.total)}`);
console.log(`CSS: ${report.cssAssets.count} / ${kb(report.cssAssets.total)}`);
console.log(
  `optimized-media: ${report.optimizedMedia.count} files / ${kb(report.optimizedMedia.total)}`,
);
if (report.optimizedMediaManifest) {
  console.log(
    `manifest ids: ${report.optimizedMediaManifest.count} @ widths ${report.optimizedMediaManifest.widths}`,
  );
}
console.log(`Content ISR (~6h) patterns: ${routeHints.contentIsr.join(", ") || "(none)"}`);
console.log(`Long ISR (~1d) patterns: ${routeHints.longIsr.join(", ") || "(none)"}`);
console.log(`Dynamic route patterns: ${routeHints.dynamic.join(", ") || "(none)"}`);
if (Object.keys(routeHints.byExpiration).length) {
  console.log("Built routeRules by expiration:", JSON.stringify(routeHints.byExpiration));
}
