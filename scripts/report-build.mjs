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

// Nitro/Vercel route hints from vite.config (parsed lightly)
const vitePath = resolve(ROOT, "vite.config.ts");
let routeHints = { isr: [], dynamic: [] };
if (existsSync(vitePath)) {
  const text = readFileSync(vitePath, "utf8");
  for (const m of text.matchAll(/"(\/[^"]+)"\s*:\s*\{\s*isr:\s*false/g)) {
    routeHints.dynamic.push(m[1]);
  }
  for (const m of text.matchAll(/"(\/[^"]+)"\s*:\s*\{\s*isr:\s*\{\s*expiration/g)) {
    routeHints.isr.push(m[1]);
  }
}
report.routeHints = routeHints;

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
console.log(`ISR route patterns: ${routeHints.isr.join(", ") || "(none)"}`);
console.log(`Dynamic route patterns: ${routeHints.dynamic.join(", ") || "(none)"}`);
