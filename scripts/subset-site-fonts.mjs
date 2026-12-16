import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const fontsDir = join(root, "public", "fonts");
const backupDir = join(root, "reports", "font-swap", "pre-subset");
mkdirSync(backupDir, { recursive: true });

const textSources = [
  "src/lib/i18n/messages.ts",
  "src/lib/site-config.ts",
  "src/lib/i18n/landing-en.ts",
  "src/lib/seo/critical-css.ts",
];

let blob = [
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  "Top1Markting SEO GEO UI/UX WhatsApp ChatGPT Gemini Google RTL A/B",
  "·•—–-_/.,:;!?()[]{}@#%&*+=<>\"'\\'٪،؛؟٠١٢٣٤٥٦٧٨٩",
].join("\n");

for (const file of textSources) {
  try {
    blob += `\n${readFileSync(join(root, file), "utf8")}`;
  } catch {
    // optional
  }
}

const set = new Set();
for (const ch of blob) {
  const c = ch.codePointAt(0);
  if (c == null || c < 0x20 || c === 0x7f) continue;
  set.add(c);
}
const unicodes = [...set]
  .sort((a, b) => a - b)
  .map((c) => `U+${c.toString(16).toUpperCase().padStart(4, "0")}`)
  .join(",");
writeFileSync(join(root, "reports", "font-swap", "site-unicodes.txt"), unicodes);

const files = [
  "ibm-plex-sans-arabic-400-arabic.woff2",
  "ibm-plex-sans-arabic-400-latin.woff2",
  "ibm-plex-sans-arabic-500-arabic.woff2",
  "ibm-plex-sans-arabic-500-latin.woff2",
  "ibm-plex-sans-arabic-600-arabic.woff2",
  "ibm-plex-sans-arabic-600-latin.woff2",
  "ibm-plex-sans-arabic-700-arabic.woff2",
  "ibm-plex-sans-arabic-700-latin.woff2",
];

for (const name of files) {
  const src = join(fontsDir, name);
  const bak = join(backupDir, name);
  if (!existsSync(bak)) copyFileSync(src, bak);
  const out = join(fontsDir, `${name}.tmp`);
  execFileSync(
    "pyftsubset",
    [
      src,
      `--unicodes=${unicodes}`,
      "--layout-features=*",
      "--flavor=woff2",
      `--output-file=${out}`,
    ],
    { stdio: "inherit" },
  );
  const before = readFileSync(src).length;
  const after = readFileSync(out).length;
  copyFileSync(out, src);
  console.log(`${name}: ${before} -> ${after} (${Math.round((after / before) * 100)}%)`);
}
