/**
 * Persist city-token stripping on city×service supporting blog posts in Firestore.
 * Runtime SSR already strips for Google; this updates CMS source fields.
 *
 * Usage:
 *   node scripts/de-city-blog-bodies.mjs           # dry-run
 *   node scripts/de-city-blog-bodies.mjs --apply   # write updates
 */
import { build } from "esbuild";
import { createSign } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const APPLY = process.argv.includes("--apply");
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

const STRING_FIELDS = [
  "title",
  "excerpt",
  "metaTitle",
  "metaDescription",
  "content",
  "titleEn",
  "excerptEn",
  "metaTitleEn",
  "metaDescriptionEn",
  "contentEn",
];

const { isCityServiceBlogSlug, stripCityFromBlogCopy, stripCityFromBlogHtml } =
  await loadStripHelpers();
const sa = parseServiceAccount();
const token = await getAccessToken(sa);
const documents = await listAllPosts(sa, token);

const changes = [];
for (const doc of documents) {
  const id = doc.name.split("/").pop();
  const f = doc.fields || {};
  const slug = field(f, "slug") || id;
  if (!isCityServiceBlogSlug(slug)) continue;

  const patch = {};
  for (const key of STRING_FIELDS) {
    const raw = field(f, key);
    if (!raw) continue;
    const next =
      key === "content" || key === "contentEn"
        ? stripCityFromBlogHtml(raw, slug)
        : stripCityFromBlogCopy(raw, slug) || raw;
    if (next !== raw) patch[key] = next;
  }
  if (Object.keys(patch).length) changes.push({ id, slug, patch });
}

console.log(
  `[de-city-blog] ${APPLY ? "APPLY" : "DRY-RUN"} — ${changes.length} city×service posts need body/title cleanup`,
);
for (const row of changes.slice(0, 40)) {
  console.log(`  - ${row.slug} (${Object.keys(row.patch).join(", ")})`);
}
if (changes.length > 40) console.log(`  … +${changes.length - 40} more`);

mkdirSync(join(ROOT, "backups"), { recursive: true });
const reportPath = join(ROOT, "backups", "de-city-blog-report.json");
writeFileSync(reportPath, JSON.stringify({ apply: APPLY, changes }, null, 2));
console.log(`Report: ${reportPath}`);

if (!APPLY) {
  console.log("Re-run with --apply to write Firestore updates.");
  process.exit(0);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function patchPost(row, attempt = 1) {
  const fields = {};
  for (const [k, v] of Object.entries(row.patch)) {
    fields[k] = { stringValue: v };
  }
  fields.updatedAt = { stringValue: new Date().toISOString() };
  const paths = [...Object.keys(row.patch), "updatedAt"];
  const qs = paths.map((p) => `updateMask.fieldPaths=${encodeURIComponent(p)}`).join("&");
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(sa.project_id)}/databases/(default)/documents/blog_posts/${encodeURIComponent(row.id)}?${qs}`;
  try {
    const res = await fetch(url, {
      method: "PATCH",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ fields }),
    });
    if (res.ok) return { ok: true };
    const body = await res.text();
    if ((res.status === 429 || res.status === 503 || res.status >= 500) && attempt < 10) {
      const wait = Math.min(45_000, 800 * 2 ** attempt);
      console.warn(`RETRY ${row.slug} (${res.status}) wait ${wait}ms attempt ${attempt}`);
      await sleep(wait);
      return patchPost(row, attempt + 1);
    }
    return { ok: false, body };
  } catch (err) {
    if (attempt < 10) {
      const wait = Math.min(45_000, 1000 * 2 ** attempt);
      console.warn(`RETRY ${row.slug} (network: ${err?.cause?.code || err.message}) wait ${wait}ms attempt ${attempt}`);
      await sleep(wait);
      return patchPost(row, attempt + 1);
    }
    return { ok: false, body: String(err?.stack || err) };
  }
}

let ok = 0;
const failed = [];
for (const [i, row] of changes.entries()) {
  const result = await patchPost(row);
  if (!result.ok) {
    console.error(`FAIL ${row.slug}:`, result.body);
    failed.push(row.slug);
    process.exitCode = 1;
  } else {
    ok += 1;
    if ((ok % 10 === 0) || ok === changes.length) {
      console.log(`[de-city-blog] progress ${ok}/${changes.length}`);
    }
  }
  // Pace writes to stay under Firestore bandwidth caps
  if ((i + 1) % 3 === 0) await sleep(700);
  else await sleep(250);
}
console.log(`[de-city-blog] updated ${ok}/${changes.length}`);
if (failed.length) console.error(`[de-city-blog] failed: ${failed.join(", ")}`);
