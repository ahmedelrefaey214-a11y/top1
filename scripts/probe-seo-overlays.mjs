import { readFileSync, existsSync } from "node:fs";

const htmlPath = "reports/lighthouse/_probe5.html";
if (existsSync(htmlPath)) {
  const html = readFileSync(htmlPath, "utf8");
  console.log("html has seo-overlays string", html.includes("seo-overlays"));
  const preloads = [...html.matchAll(/preloads:\$R\[(\d+)\]=\[([^\]]*)\]/g)];
  console.log(
    "embedded preloads",
    preloads.map((m) => m[0].slice(0, 240)),
  );
  const links = [...html.matchAll(/rel="modulepreload"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
  console.log("modulepreload", links);
}

const idx = process.argv[2];
if (idx && existsSync(idx)) {
  const b = readFileSync(idx, "utf8");
  console.log("bundle len", b.length);
  console.log("mentions seo-overlays", b.includes("seo-overlays"));
  console.log("mentions landing-pages", b.includes("landing-pages"));
  const m = b.match(/seo-overlays-[A-Za-z0-9_-]+/g);
  console.log("refs", m && [...new Set(m)]);
}
