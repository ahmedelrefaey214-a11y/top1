import { readFileSync } from "node:fs";

const files = process.argv.slice(2);
for (const f of files) {
  const j = JSON.parse(readFileSync(f, "utf8"));
  console.log("\n===", f, "===");
  console.log(
    "LCP",
    Math.round(j.audits["largest-contentful-paint"].numericValue),
    "TBT",
    Math.round(j.audits["total-blocking-time"].numericValue),
    "CLS",
    j.audits["cumulative-layout-shift"].numericValue,
    "TTI",
    Math.round(j.audits.interactive.numericValue),
    "bench",
    j.environment?.benchmarkIndex,
  );
  console.log("unused", j.audits["unused-javascript"]?.displayValue);
  const js = (j.audits["network-requests"]?.details?.items || []).filter(
    (i) => /\.js|javascript|gtag|gtm|seo-overlays|firebase/i.test((i.mimeType || "") + (i.url || "")),
  );
  console.log(
    "js count",
    js.length,
    "xferKB",
    Math.round(js.reduce((s, i) => s + (i.transferSize || 0), 0) / 1024),
  );
  js
    .sort((a, b) => (b.transferSize || 0) - (a.transferSize || 0))
    .forEach((i) =>
      console.log(
        String(Math.round((i.transferSize || 0) / 1024)).padStart(5),
        "KB",
        String(Math.round(i.networkRequestTime || 0)).padStart(6),
        (i.url || "").replace("https://www.top1markting.com", "").slice(0, 110),
      ),
    );
  console.log("bootup");
  (j.audits["bootup-time"]?.details?.items || []).slice(0, 8).forEach((i) =>
    console.log(Math.round(i.total) + "ms", (i.url || "").replace("https://www.top1markting.com", "").slice(0, 90)),
  );
  const unused = j.audits["unused-javascript"]?.details?.items || [];
  unused.forEach((i) =>
    console.log(
      "unused",
      Math.round((i.wastedBytes || 0) / 1024) + "KB /",
      Math.round((i.totalBytes || 0) / 1024) + "KB",
      (i.url || "").replace("https://www.top1markting.com", "").slice(0, 90),
    ),
  );
}
