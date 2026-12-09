#!/usr/bin/env node
/**
 * Agreed mobile Lighthouse runner for top1markting.com.
 *
 * Settings (do not change without updating the round report):
 * - Lighthouse CLI version: printed at start
 * - preset: perf
 * - form-factor: mobile
 * - throttling-method: simulate (LH default mobile: 150ms RTT, ~1.6Mbps, 4× CPU)
 * - screenEmulation: mobile 412×823 @1.75
 * - only-categories: performance
 * - Chrome: headless from local install (host UA recorded in JSON environment.hostUserAgent)
 *
 * Usage:
 *   node scripts/run-lighthouse-mobile.mjs
 *   node scripts/run-lighthouse-mobile.mjs https://www.top1markting.com/ar
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const OUT_DIR = resolve("reports/lighthouse");
mkdirSync(OUT_DIR, { recursive: true });

const DEFAULT_URLS = [
  "https://www.top1markting.com/ar",
  "https://www.top1markting.com/ar/seo-riyadh",
  "https://www.top1markting.com/ar/web-design-dubai",
];

const urls = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT_URLS;

const ver = spawnSync("npx", ["lighthouse", "--version"], { encoding: "utf8", shell: true });
const lighthouseVersion = (ver.stdout || "").trim();
console.log(`Lighthouse ${lighthouseVersion}`);

const summary = {
  lighthouseVersion,
  preset: "perf",
  formFactor: "mobile",
  throttlingMethod: "simulate",
  onlyCategories: ["performance"],
  chromeFlags: "--headless --no-sandbox --disable-gpu",
  note:
    "Simulate throttling + local CPU (benchmarkIndex in each JSON). Lab variance is expected vs another machine; compare with the same script.",
  runs: [],
};

for (const url of urls) {
  const slug = url.replace(/^https?:\/\//, "").replace(/[^\w.-]+/g, "_");
  const outBase = resolve(OUT_DIR, slug);
  console.log(`\n→ ${url}`);
  const args = [
    "lighthouse",
    url,
    "--preset=perf",
    "--form-factor=mobile",
    "--screenEmulation.mobile=true",
    "--throttling-method=simulate",
    "--only-categories=performance",
    "--output=json",
    "--output=html",
    `--output-path=${outBase}`,
    "--chrome-flags=--headless --no-sandbox --disable-gpu",
    "--quiet",
  ];
  const run = spawnSync("npx", args, { encoding: "utf8", shell: true, stdio: "inherit" });
  if (run.status !== 0) {
    console.error(`Lighthouse failed for ${url} (exit ${run.status})`);
    process.exit(run.status || 1);
  }
  const jsonPath = existsSync(`${outBase}.report.json`)
    ? `${outBase}.report.json`
    : `${outBase}.json`;
  const report = JSON.parse(readFileSync(jsonPath, "utf8"));
  const row = {
    url,
    json: jsonPath,
    html: jsonPath.replace(/\.json$/, ".html").replace(/\.report\.html$/, ".report.html"),
    lighthouseVersion: report.lighthouseVersion,
    fetchTime: report.fetchTime,
    hostUserAgent: report.environment?.hostUserAgent,
    networkUserAgent: report.environment?.networkUserAgent,
    benchmarkIndex: report.environment?.benchmarkIndex,
    formFactor: report.configSettings?.formFactor,
    throttlingMethod: report.configSettings?.throttlingMethod,
    throttling: report.configSettings?.throttling,
    performance: Math.round((report.categories?.performance?.score || 0) * 100),
    LCP_ms: Math.round(report.audits["largest-contentful-paint"]?.numericValue || 0),
    TBT_ms: Math.round(report.audits["total-blocking-time"]?.numericValue || 0),
    CLS: report.audits["cumulative-layout-shift"]?.numericValue,
    TTI_ms: Math.round(report.audits.interactive?.numericValue || 0),
  };
  summary.runs.push(row);
  console.log(
    `  score=${row.performance} LCP=${row.LCP_ms}ms TBT=${row.TBT_ms}ms CLS=${row.CLS?.toFixed?.(3) ?? row.CLS} TTI=${row.TTI_ms}ms`,
  );
}

const summaryPath = resolve(OUT_DIR, "run-summary.json");
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`);
console.log(`\nWrote ${summaryPath}`);
