/**
 * Build the deferred city-article redirect map for review.
 * Usage: node scripts/city-post-redirect-map.mjs <origin> <out.md>
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const ORIGIN = (process.argv[2] || "http://127.0.0.1:5173").replace(/\/$/, "");
const OUT = resolve(process.cwd(), process.argv[3] || "reports/city-post-redirect-map.md");

const PAIRS = [
  ["seo-company-riyadh", "/seo-riyadh"],
  ["seo-company-qassim-buraidah", "/seo-qassim"],
  ["seo-company-abu-dhabi", "/seo-abu-dhabi"],
  ["seo-company-dubai", "/seo-dubai"],
  ["seo-services-dubai", "/seo-dubai"],
  ["company-seo-dubai", "/seo-dubai"],
  ["seo-websites-dubai", "/seo-dubai"],
  ["local-seo-dubai", "/seo-dubai"],
  ["website-design-company-riyadh", "/web-design-riyadh"],
  ["website-design-company-dammam", "/web-design-dammam"],
  ["website-design-company-khobar", "/web-design-khobar"],
  ["website-design-company-qassim-buraidah", "/web-design-qassim"],
  ["company-website-design-al-qassim", "/web-design-qassim"],
  ["company-website-design-jeddah", "/web-design-jeddah"],
  ["web-design-jeddah", "/web-design-jeddah"],
  ["company-website-design-dubai", "/web-design-dubai"],
  ["web-design-dubai", "/web-design-dubai"],
  ["professional-websites-dubai", "/web-design-dubai"],
  ["web-development-company-dubai", "/web-design-dubai"],
  ["service-websites-dubai", "/web-design-dubai"],
  ["custom-web-development-dubai", "/web-design-dubai"],
  ["web-design-abu-dhabi", "/web-design-abu-dhabi"],
  ["web-development-company-abu-dhabi", "/web-design-abu-dhabi"],
  ["web-design-company-sharjah", "/web-design-sharjah"],
  ["web-development-company-sharjah", "/web-design-sharjah"],
];

const FORBIDDEN = new Set([
  "website-design-company-qassim-buraidah",
  "professional-websites-dubai",
]);

function arabicWords(html) {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  return (text.match(/[\u0600-\u06FF]+/g) || []).length;
}

async function page(path) {
  const res = await fetch(`${ORIGIN}${path}`, { redirect: "manual" });
  const html = await res.text();
  return {
    status: res.status,
    location: res.headers.get("location") || "",
    words: arabicWords(html),
  };
}

const targets = new Map();
const rows = [];
for (const [slug, landing] of PAIRS) {
  const article = await page(`/ar/blog/${slug}`);
  if (!targets.has(landing)) targets.set(landing, await page(`/ar${landing}`));
  const target = targets.get(landing);
  let decision = "مؤهل للمراجعة";
  if (FORBIDDEN.has(slug)) decision = "ممنوع حالياً";
  else if (target.words < 800) decision = "الهدف أقل من 800";
  else if (article.status !== 200 || target.status !== 200) decision = "ليست 200";
  rows.push({
    from: `/ar/blog/${slug}`,
    to: `/ar${landing}`,
    articleStatus: article.status,
    articleWords: article.words,
    targetStatus: target.status,
    targetWords: target.words,
    decision,
  });
}

const lines = [
  "# خريطة تحويل مقالات المدن — للمراجعة",
  "",
  "الفرع المؤجّل: `chore/city-post-redirects`. فرع العناوين لا يضيف أي 301.",
  "",
  "القاعدة: ممنوع التحويل إلى صفحة أقل من 800 كلمة عربية، وممنوع تحويل `/ar/blog/website-design-company-qassim-buraidah` و`/ar/blog/professional-websites-dubai` حالياً.",
  "",
  "عدّ الكلمات: كلمات عربية في HTML بعد إزالة السكربت والأنماط، من المعاينة المحلية.",
  "",
  "| من | إلى | حالة المقال | كلمات المقال | حالة الهدف | كلمات الهدف | القرار |",
  "|---|---|---:|---:|---:|---:|---|",
  ...rows.map(
    (row) =>
      `| ${row.from} | ${row.to} | ${row.articleStatus} | ${row.articleWords} | ${row.targetStatus} | ${row.targetWords} | ${row.decision} |`,
  ),
  "",
  `مؤهل: ${rows.filter((row) => row.decision === "مؤهل للمراجعة").length}`,
  `موقوف: ${rows.filter((row) => row.decision !== "مؤهل للمراجعة").length}`,
  "",
];

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${lines.join("\n")}\n`);
console.log(lines.join("\n"));
