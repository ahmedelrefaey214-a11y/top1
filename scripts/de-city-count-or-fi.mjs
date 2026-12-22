/**
 * Retired: city names stay in blog titles and bodies.
 * Usage: node scripts/de-city-count-or-fi.mjs
 */
console.error("de-city-count-or-fi.mjs is retired. City names stay in blog copy.");
process.exit(1);
/**
import { build } from "esbuild";
import { createSign } from "node:crypto";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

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

/**
 * Simulate strip without the أو→في tidy, then count remnants the tidy will fix.
 * We count on intermediate text: city removed, then look for أو في أي/منطقة…
 */
function stripCityOnlyForCount(text, slug, helpers) {
  // Use public strip, then reverse-detect isn't possible — instead count on
  // a one-pass city removal without أو tidy by calling strip and also scanning
  // the pre-tidy path via counting on content after city token removal only.
  // Practical approach: strip fully, and ALSO count pattern on city-stripped
  // text produced by replacing cities then measuring أو في قبل tidy.
  // Simplest accurate count: apply city-name removal patterns only (duplicate
  // minimal), then countOrFiLocationRemnants, then compare after full strip.
  return helpers.stripCityFromBlogCopy
    ? null
    : null;
}

const {
  isCityServiceBlogSlug,
  stripCityFromBlogCopy,
  stripCityFromBlogHtml,
  countOrFiLocationRemnants,
} = await loadStripHelpers();

// Bundle a small helper: city strip without أو tidy — import from rebuilt module
// countOrFiLocationRemnants runs on text AFTER city deletion but the public
// stripCityFromBlogCopy already includes tidy. So count on the RAW text after
// manually removing city phrases the same way, OR count how many times the
// pattern exists in the raw CMS text that becomes the remnant after strip.
//
// Best signal for the user: for each city post, take raw fields, remove city
// tokens with stripCityFromBlogHtml/Copy but count remnants on an intermediate
// built inside count script by stripping cities then counting BEFORE أو tidy.
// Since tidy is inside stripCityTokens, we count pattern in RAW content that
// matches «في CITY أو في أي» — that collapses to «أو في أي» after city strip.

const CITY_HINT =
  /(الرياض|رياض|جدة|جده|الدمام|دمام|الخبر|القصيم|قصيم|بريدة|بريده|دبي|أبوظبي|ابوظبي|الشارقة|شارقة|Riyadh|Jeddah|Dammam|Dubai|Sharjah|Qassim|Buraidah)/iu;

const sa = parseServiceAccount();
const token = await getAccessToken(sa);
const documents = await listAllPosts(sa, token);

let cityPosts = 0;
let remnantHits = 0;
let postsWithRemnant = 0;
const examples = [];

const fields = [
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

for (const doc of documents) {
  const f = doc.fields || {};
  const slug = field(f, "slug") || doc.name.split("/").pop();
  if (!isCityServiceBlogSlug(slug)) continue;
  cityPosts += 1;

  let postHits = 0;
  for (const key of fields) {
    const raw = field(f, key);
    if (!raw) continue;
    // Intermediate: strip city but detect «في CITY أو في أي» in raw → remnant after strip
    // Count raw patterns that become أو في بعد حذف المدينة
    const cityThenOrFi =
      raw.match(
        new RegExp(
          String.raw`في\s+(?:مدينة\s+)?${CITY_HINT.source}\s+أو\s+في\s+(?=أي|منطقة|مدينة|مكان|موقع|دولة|بلد)`,
          "giu",
        ),
      ) || [];
    const baCityThenOrFi =
      raw.match(
        new RegExp(
          String.raw`ب(?:ال)?${CITY_HINT.source}\s+أو\s+في\s+(?=أي|منطقة|مدينة|مكان|موقع|دولة|بلد)`,
          "giu",
        ),
      ) || [];
    // Also count if already «أو في أي» next to a city mention in same field (post-partial edits)
    const already = countOrFiLocationRemnants(raw);
    const hits = cityThenOrFi.length + baCityThenOrFi.length + already;
    postHits += hits;

    // Verify tidy fixes the strip result
    const stripped =
      key === "content" || key === "contentEn"
        ? stripCityFromBlogHtml(raw, slug)
        : stripCityFromBlogCopy(raw, slug);
    if (countOrFiLocationRemnants(stripped) > 0) {
      examples.push({ slug, key, note: "still-present-after-strip", sample: stripped.slice(0, 120) });
    }
  }

  if (postHits > 0) {
    postsWithRemnant += 1;
    remnantHits += postHits;
    if (examples.length < 8) {
      examples.push({ slug, hits: postHits });
    }
  }
}

console.log(`[or-fi count] city×service posts: ${cityPosts}`);
console.log(`[or-fi count] pattern hits (في CITY أو في أي/منطقة… + already أو في): ${remnantHits}`);
console.log(`[or-fi count] posts containing ≥1 hit: ${postsWithRemnant}`);
if (examples.length) {
  console.log("[or-fi count] examples:");
  for (const e of examples.slice(0, 8)) console.log(" ", e);
}
