import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

mkdirSync("reports/lighthouse/samples", { recursive: true });
const url = "https://www.top1markting.com/ar";
const n = Number(process.argv[2] || 3);
const rows = [];
for (let i = 1; i <= n; i++) {
  const out = resolve("reports/lighthouse/samples", `home-${i}`);
  console.log(`\n→ sample ${i}/${n}`);
  const run = spawnSync(
    "npx",
    [
      "lighthouse",
      url,
      "--preset=perf",
      "--form-factor=mobile",
      "--screenEmulation.mobile=true",
      "--throttling-method=simulate",
      "--only-categories=performance",
      "--output=json",
      `--output-path=${out}`,
      "--chrome-flags=--headless --no-sandbox --disable-gpu",
      "--quiet",
    ],
    { encoding: "utf8", shell: true, stdio: "inherit" },
  );
  if (run.status !== 0) {
    console.error("failed sample", i);
    continue;
  }
  const jsonPath = [`${out}.report.json`, `${out}.json`, out].find((p) => existsSync(p));
  if (!jsonPath) {
    console.error("no json for sample", i);
    continue;
  }
  const dest = resolve("reports/lighthouse/samples", `home-${i}.json`);
  if (jsonPath !== dest) copyFileSync(jsonPath, dest);
  const j = JSON.parse(readFileSync(jsonPath, "utf8"));
  const row = {
    sample: i,
    LCP: Math.round(j.audits["largest-contentful-paint"].numericValue),
    TBT: Math.round(j.audits["total-blocking-time"].numericValue),
    CLS: j.audits["cumulative-layout-shift"].numericValue,
    TTFB: Math.round(j.audits["server-response-time"]?.numericValue || 0),
    bench: j.environment?.benchmarkIndex,
  };
  rows.push(row);
  console.log(row);
}
console.log("\nSUMMARY", JSON.stringify(rows, null, 2));
