import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

function scan(label, file) {
  if (!existsSync(file)) {
    console.log("missing", file);
    return;
  }
  const b = readFileSync(file, "utf8");
  console.log("\n", label, file, "chars", b.length, "KB", (b.length / 1024).toFixed(1));
  const needles = [
    "firebase",
    "firestore",
    "lucide",
    "tailwind-merge",
    "clsx",
    "admin",
    "localize",
    "react-query",
    "router",
    "Toast",
    "SiteFooter",
    "WhatsApp",
    "landing-pages",
    "seo-overlays",
    "blog-copy",
    "cms-en",
    "HomeBelowFold",
    "MarketsContact",
  ];
  for (const n of needles) {
    const re = new RegExp(n, "gi");
    const m = b.match(re);
    console.log(" ", n, m ? m.length : 0);
  }
}

const dir = ".vercel/output/static/assets";
if (existsSync(dir)) {
  const name = readdirSync(dir).find((f) => f.startsWith("app-shell-") && f.endsWith(".js"));
  if (name) scan("local", join(dir, name));
}
scan("live", "reports/lighthouse/app-shell-live.js");
