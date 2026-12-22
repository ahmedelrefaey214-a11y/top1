/**
 * Retired: city names stay in blog titles and bodies.
 * Usage: node scripts/de-city-blog-preview.mjs
 */
console.error("de-city-blog-preview.mjs is retired. City names stay in blog copy.");
process.exit(1);
/**
import { build } from "esbuild";
import { createSign } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SAMPLE = 5;
const ROOT = process.cwd();

function loadEnvFile() {
  const path = resolve(ROOT, ".env");
  if (!existsSync(path)) return;
  for (const raw of readFileSync(path, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env) || !process.env[key]) process.env[key] = value;
  }
}

loadEnvFile();

function b64url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function parseServiceAccount() {
  const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON || "");
  sa.private_key = String(sa.private_key).replace(/\\n/g, "\n");
  return sa;
}

async function getAccessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: "https://www.googleapis.com/auth/datastore",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  );
  const unsigned = `${header}.${claim}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  const jwt = `${unsigned}.${signer.sign(sa.private_key, "base64url")}`;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });
  const json = await res.json();
  if (!json.access_token) throw new Error(JSON.stringify(json));
  return json.access_token;
}

function field(f, k) {
  const v = f?.[k];
  if (!v) return "";
  if (v.stringValue != null) return v.stringValue;
  return "";
}

function plain(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function snippet(text, max = 220) {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max)}…`;
}

function looksBroken(text) {
  const t = String(text || "");
  const issues = [];
  if (/\sفي\s*$/u.test(t) || /\sفي\s+[|–—,:.!؟?]/u.test(t)) issues.push("orphan-في");
  if (/\sin\s*$/i.test(t) || /\sin\s+[|–—,:.!?;]/i.test(t)) issues.push("orphan-in");
  if (/\s{2,}/.test(t)) issues.push("double-space");
  if (/[|–—,:]\s*[|–—,:]/u.test(t)) issues.push("double-punct");
  if (/إلكتروني في\b/u.test(t) || /متجر في\b/u.test(t) || /مواقع في\b/u.test(t)) {
    issues.push("phrase-في-dangling");
  }
  return issues;
}

async function loadStripHelpers() {
  const outDir = join(ROOT, "node_modules", ".cache", "de-city-blog");
  mkdirSync(outDir, { recursive: true });
  const outfile = join(outDir, "city-blog-support.mjs");
  await build({
    entryPoints: [join(ROOT, "src/lib/seo/city-blog-support.ts")],
    outfile,
    bundle: true,
    platform: "node",
    format: "esm",
    target: "node20",
    packages: "external",
    logLevel: "warning",
  });
  return import(pathToFileURL(outfile).href);
}

async function listAllPosts(sa, token) {
  const docs = [];
  let pageToken = "";
  do {
    const qs = new URLSearchParams({ pageSize: "100" });
    if (pageToken) qs.set("pageToken", pageToken);
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(sa.project_id)}/databases/(default)/documents/blog_posts?${qs}`;
    const res = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
    const data = await res.json();
    if (!res.ok) throw new Error(JSON.stringify(data));
    docs.push(...(data.documents || []));
    pageToken = data.nextPageToken || "";
  } while (pageToken);
  return docs;
}

const { isCityServiceBlogSlug, stripCityFromBlogCopy, stripCityFromBlogHtml } =
  await loadStripHelpers();
const sa = parseServiceAccount();
const token = await getAccessToken(sa);
const documents = await listAllPosts(sa, token);

const preferred = [
  "ecommerce-store-design-company-riyadh",
  "company-website-design-jeddah",
  "clinic-website-design-dubai",
  "ecommerce-store-design-company-dammam",
  "company-website-design-al-qassim",
];

const cityPosts = [];
for (const doc of documents) {
  const f = doc.fields || {};
  const slug = field(f, "slug") || doc.name.split("/").pop();
  if (!isCityServiceBlogSlug(slug)) continue;
  cityPosts.push({
    id: doc.name.split("/").pop(),
    slug,
    title: field(f, "title"),
    excerpt: field(f, "excerpt"),
    metaTitle: field(f, "metaTitle"),
    metaDescription: field(f, "metaDescription"),
    content: field(f, "content"),
  });
}

const bySlug = new Map(cityPosts.map((p) => [p.slug, p]));
const samples = [];
for (const slug of preferred) {
  if (bySlug.has(slug)) samples.push(bySlug.get(slug));
}
for (const p of cityPosts) {
  if (samples.length >= SAMPLE) break;
  if (!samples.some((s) => s.slug === p.slug)) samples.push(p);
}

const rows = samples.slice(0, SAMPLE).map((p) => {
  const afterTitle = stripCityFromBlogCopy(p.title, p.slug) || p.title;
  const afterExcerpt = p.excerpt ? stripCityFromBlogCopy(p.excerpt, p.slug) || p.excerpt : "";
  const afterMeta = p.metaTitle ? stripCityFromBlogCopy(p.metaTitle, p.slug) || p.metaTitle : "";
  const afterHtml = stripCityFromBlogHtml(p.content, p.slug);
  const beforePlain = plain(p.content);
  const afterPlain = plain(afterHtml);
  const issues = [
    ...looksBroken(afterTitle).map((x) => `title:${x}`),
    ...looksBroken(afterExcerpt).map((x) => `excerpt:${x}`),
    ...looksBroken(afterMeta).map((x) => `meta:${x}`),
    ...looksBroken(afterPlain).map((x) => `body:${x}`),
  ];
  return {
    slug: p.slug,
    issues,
    title: { before: p.title, after: afterTitle },
    excerpt: { before: snippet(p.excerpt, 160), after: snippet(afterExcerpt, 160) },
    metaTitle: { before: p.metaTitle, after: afterMeta },
    body: { before: snippet(beforePlain, 280), after: snippet(afterPlain, 280) },
  };
});

console.log(`\n=== de-city preview (${rows.length} samples / ${cityPosts.length} city posts) ===\n`);
for (const [i, row] of rows.entries()) {
  console.log(`── ${i + 1}. ${row.slug}`);
  console.log(`issues: ${row.issues.length ? row.issues.join(", ") : "none"}`);
  console.log(`TITLE  before: ${row.title.before}`);
  console.log(`TITLE  after:  ${row.title.after}`);
  console.log(`META   before: ${row.metaTitle.before}`);
  console.log(`META   after:  ${row.metaTitle.after}`);
  console.log(`EXCERPT before: ${row.excerpt.before}`);
  console.log(`EXCERPT after:  ${row.excerpt.after}`);
  console.log(`BODY   before: ${row.body.before}`);
  console.log(`BODY   after:  ${row.body.after}`);
  console.log("");
}

const outPath = join(ROOT, "backups", "de-city-preview-latest.json");
mkdirSync(join(ROOT, "backups"), { recursive: true });
writeFileSync(outPath, JSON.stringify({ generatedAt: new Date().toISOString(), rows }, null, 2));
console.log(`JSON preview → ${outPath}`);

const bad = rows.filter((r) => r.issues.length);
if (bad.length) {
  console.error(`[preview] ${bad.length} sample(s) still look broken — do NOT --apply yet`);
  process.exitCode = 1;
} else {
  console.log("[preview] samples look clean (no orphan في/in flags)");
}
