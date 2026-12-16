import { readFileSync, existsSync } from "node:fs";

const files = [
  "reports/lighthouse/www.top1markting.com_ar.report.json",
  "reports/lighthouse/www.top1markting.com_ar_seo-riyadh.report.json",
  "reports/lighthouse/www.top1markting.com_ar_web-design-dubai.report.json",
  "reports/lighthouse/run-summary-fontfix.json",
  "reports/lighthouse/run-summary.json",
];
for (const f of files) {
  if (!existsSync(f)) {
    console.log("missing", f);
    continue;
  }
  const j = JSON.parse(readFileSync(f, "utf8"));
  if (j.runs) {
    console.log(f, "summary runs", j.runs.map((r) => `${r.url} LCP=${r.LCP_ms} TBT=${r.TBT_ms} CLS=${r.CLS}`));
    continue;
  }
  console.log(
    f,
    j.fetchTime,
    "LCP",
    Math.round(j.audits["largest-contentful-paint"].numericValue),
    "TBT",
    Math.round(j.audits["total-blocking-time"].numericValue),
    "CLS",
    j.audits["cumulative-layout-shift"].numericValue,
  );
}
