import { readFileSync } from "node:fs";

const j = JSON.parse(readFileSync(process.argv[2], "utf8"));
console.log("file", process.argv[2]);
console.log("CLS", j.audits["cumulative-layout-shift"]?.numericValue);
console.log("TBT", Math.round(j.audits["total-blocking-time"]?.numericValue || 0));
const shifts = j.audits["layout-shifts"]?.details?.items || [];
console.log("shifts", shifts.length);
for (const s of shifts) {
  console.log(
    " shift",
    s.score,
    s.node?.selector,
    (s.node?.nodeLabel || "").slice(0, 80),
  );
  const causes = s.subItems?.items || [];
  for (const c of causes.slice(0, 6)) {
    console.log("  cause", c.cause, c.extra?.value || "");
  }
}
const tasks = j.audits["long-tasks"]?.details?.items || [];
console.log("long tasks", tasks.length);
for (const t of tasks.slice(0, 12)) {
  console.log(" task", t.duration, Math.round(t.startTime), (t.url || "").replace("https://www.top1markting.com", ""));
}
