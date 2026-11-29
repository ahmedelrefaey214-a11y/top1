/**
 * Pre-generate static WebP/JPEG for media IDs referenced by published CMS content.
 * Writes public/optimized-media/{id}/w{width}.{webp|jpg} + manifests.
 *
 * Usage:
 *   node scripts/prebuild-media.mjs
 *   node scripts/prebuild-media.mjs --force
 *   node scripts/prebuild-media.mjs --all   # every media doc (heavy)
 *
 * Safe no-op when credentials/network unavailable (exit 0).
 */
import { createSign } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const OUT_DIR = resolve(ROOT, "public", "optimized-media");
const MANIFEST_PATH = resolve(OUT_DIR, "manifest.json");
const SRC_MANIFEST = resolve(ROOT, "src", "lib", "cms", "optimized-media-manifest.json");
const WIDTHS = [480, 640, 960];
const FORCE = process.argv.includes("--force");
const ALL = process.argv.includes("--all");
const MEDIA_RE = /\/media\/([a-zA-Z0-9_-]+)/g;

const CMS_COLLECTIONS = [
  "services",
  "portfolio",
  "blogPosts",
  "authors",
  "testimonials",
  "faqs",
  "pages",
  "siteStats",
];

/** Single-document paths scanned in addition to list collections. */
const CMS_SINGLE_DOCS = ["siteSettings/global"];

function loadEnvFile() {
  const path = resolve(ROOT, ".env");
  if (!existsSync(path)) return;
  const text = readFileSync(path, "utf8");
  for (const raw of text.split(/\r?\n/)) {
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
  const tokRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });
  const tok = await tokRes.json();
  if (!tok.access_token) throw new Error(`token: ${JSON.stringify(tok)}`);
  return tok.access_token;
}

async function fetchWithRetry(url, opts = {}, tries = 5) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      return await fetch(url, opts);
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 700 * (i + 1)));
    }
  }
  throw lastErr;
}

function collectIdsFromValue(value, into) {
  if (value == null) return;
  if (typeof value === "string") {
    for (const m of value.matchAll(MEDIA_RE)) into.add(m[1]);
    return;
  }
  if (Array.isArray(value)) {
    for (const v of value) collectIdsFromValue(v, into);
    return;
  }
  if (typeof value === "object") {
    for (const v of Object.values(value)) collectIdsFromValue(v, into);
  }
}

function decodeField(f) {
  if (!f) return null;
  if (f.stringValue != null) return f.stringValue;
  if (f.integerValue != null) return Number(f.integerValue);
  if (f.doubleValue != null) return f.doubleValue;
  if (f.booleanValue != null) return f.booleanValue;
  if (f.arrayValue) return (f.arrayValue.values || []).map(decodeField);
  if (f.mapValue) {
    const o = {};
    for (const [k, v] of Object.entries(f.mapValue.fields || {})) o[k] = decodeField(v);
    return o;
  }
  return null;
}

async function listCollectionDocs(projectId, apiKey, accessToken, collection) {
  const docs = [];
  let pageToken = "";
  do {
    const params = new URLSearchParams({ pageSize: "100" });
    if (pageToken) params.set("pageToken", pageToken);
    let url;
    let headers = {};
    if (accessToken) {
      url =
        `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
        `/databases/(default)/documents/${encodeURIComponent(collection)}?${params}`;
      headers = { Authorization: `Bearer ${accessToken}` };
    } else {
      params.set("key", apiKey);
      url =
        `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
        `/databases/(default)/documents/${encodeURIComponent(collection)}?${params}`;
    }
    const res = await fetchWithRetry(url, { headers });
    const data = await res.json();
    if (!res.ok) {
      // collection may not exist
      if (res.status === 404) return docs;
      throw new Error(`list ${collection}: ${JSON.stringify(data).slice(0, 240)}`);
    }
    for (const doc of data.documents || []) {
      const fields = {};
      for (const [k, v] of Object.entries(doc.fields || {})) fields[k] = decodeField(v);
      docs.push(fields);
    }
    pageToken = data.nextPageToken || "";
  } while (pageToken);
  return docs;
}

async function listAllMediaIds(projectId, apiKey, accessToken) {
  const ids = [];
  let pageToken = "";
  do {
    const params = new URLSearchParams({ pageSize: "100" });
    params.append("mask.fieldPaths", "size");
    if (pageToken) params.set("pageToken", pageToken);
    let url;
    let headers = {};
    if (accessToken) {
      url =
        `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
        `/databases/(default)/documents/media?${params}`;
      headers = { Authorization: `Bearer ${accessToken}` };
    } else {
      params.set("key", apiKey);
      url =
        `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
        `/databases/(default)/documents/media?${params}`;
    }
    const res = await fetchWithRetry(url, { headers });
    const data = await res.json();
    if (!res.ok) throw new Error(`list media: ${JSON.stringify(data).slice(0, 240)}`);
    for (const doc of data.documents || []) ids.push(doc.name.split("/").pop());
    pageToken = data.nextPageToken || "";
  } while (pageToken);
  return ids;
}

async function readSingleDoc(projectId, apiKey, accessToken, docPath) {
  let url;
  let headers = {};
  if (accessToken) {
    url =
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
      `/databases/(default)/documents/${docPath}`;
    headers = { Authorization: `Bearer ${accessToken}` };
  } else {
    url =
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
      `/databases/(default)/documents/${docPath}?key=${encodeURIComponent(apiKey)}`;
  }
  const res = await fetchWithRetry(url, { headers });
  if (res.status === 404) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(`read ${docPath}: ${JSON.stringify(data).slice(0, 200)}`);
  const fields = {};
  for (const [k, v] of Object.entries(data.fields || {})) fields[k] = decodeField(v);
  return fields;
}

async function collectReferencedMediaIds(projectId, apiKey, accessToken) {
  const ids = new Set();
  for (const docPath of CMS_SINGLE_DOCS) {
    try {
      const doc = await readSingleDoc(projectId, apiKey, accessToken, docPath);
      if (doc) collectIdsFromValue(doc, ids);
      console.log(
        `[prebuild-media] scanned ${docPath}: ${doc ? 1 : 0} docs → ${ids.size} ids so far`,
      );
    } catch (err) {
      console.warn(`[prebuild-media] skip ${docPath}:`, err.message || err);
    }
  }
  for (const collection of CMS_COLLECTIONS) {
    try {
      const docs = await listCollectionDocs(projectId, apiKey, accessToken, collection);
      for (const doc of docs) collectIdsFromValue(doc, ids);
      console.log(`[prebuild-media] scanned ${collection}: ${docs.length} docs → ${ids.size} ids so far`);
    } catch (err) {
      console.warn(`[prebuild-media] skip ${collection}:`, err.message || err);
    }
  }
  // Also scan local seed/fallback files for /media/ refs
  for (const rel of [
    "src/lib/cms/fallback-data.ts",
    "src/lib/site-images.ts",
    "scripts/firestore-initial-seed.json",
  ]) {
    const p = resolve(ROOT, rel);
    if (!existsSync(p)) continue;
    collectIdsFromValue(readFileSync(p, "utf8"), ids);
  }
  return [...ids];
}

async function readMediaBytes(projectId, apiKey, accessToken, id) {
  let url;
  let headers = {};
  if (accessToken) {
    url =
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
      `/databases/(default)/documents/media/${encodeURIComponent(id)}`;
    headers = { Authorization: `Bearer ${accessToken}` };
  } else {
    url =
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
      `/databases/(default)/documents/media/${encodeURIComponent(id)}` +
      `?key=${encodeURIComponent(apiKey)}`;
  }
  const res = await fetchWithRetry(url, { headers });
  if (res.status === 404) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(`read ${id}: ${JSON.stringify(data).slice(0, 200)}`);
  const contentType = data.fields?.contentType?.stringValue || "image/jpeg";
  const dataBase64 = data.fields?.dataBase64?.stringValue;
  if (!dataBase64) return null;
  return { contentType, bytes: Buffer.from(dataBase64, "base64") };
}

function writeManifest(items) {
  const next = {
    version: 1,
    generatedAt: new Date().toISOString(),
    widths: WIDTHS,
    items,
  };
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(MANIFEST_PATH, `${JSON.stringify(next, null, 2)}\n`, "utf8");
  writeFileSync(SRC_MANIFEST, `${JSON.stringify(next, null, 2)}\n`, "utf8");
  return next;
}

async function main() {
  if (process.env.SKIP_MEDIA_PREBUILD === "1") {
    console.log("[prebuild-media] skipped (SKIP_MEDIA_PREBUILD=1)");
    return;
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || "";
  const apiKey = process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY || "";

  let accessToken = null;
  const saRaw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON || "";
  if (saRaw) {
    try {
      const sa = JSON.parse(saRaw);
      sa.private_key = String(sa.private_key).replace(/\\n/g, "\n");
      accessToken = await getAccessToken(sa);
    } catch (err) {
      console.warn("[prebuild-media] service account auth failed:", err.message || err);
    }
  }

  if (!projectId || (!apiKey && !accessToken)) {
    console.warn(
      "[prebuild-media] no Firebase credentials — keeping existing optimized-media (if any)",
    );
    return;
  }

  let sharp;
  try {
    sharp = (await import("sharp")).default;
  } catch (err) {
    console.warn("[prebuild-media] sharp unavailable:", err.message || err);
    return;
  }

  mkdirSync(OUT_DIR, { recursive: true });

  let ids;
  try {
    ids = ALL
      ? await listAllMediaIds(projectId, apiKey, accessToken)
      : await collectReferencedMediaIds(projectId, apiKey, accessToken);
  } catch (err) {
    console.warn("[prebuild-media] id discovery failed:", err.message || err);
    return;
  }

  console.log(`[prebuild-media] targeting ${ids.length} media ids${ALL ? " (--all)" : " (referenced)"}`);

  const items = {};
  let built = 0;
  let skipped = 0;
  let failed = 0;

  for (const id of ids) {
    const dir = resolve(OUT_DIR, id);
    const allExist =
      !FORCE &&
      WIDTHS.every(
        (w) =>
          existsSync(resolve(dir, `w${w}.webp`)) && existsSync(resolve(dir, `w${w}.jpg`)),
      );
    if (allExist) {
      items[id] = { widths: [...WIDTHS], formats: ["webp", "jpeg"] };
      skipped += 1;
      continue;
    }

    try {
      const media = await readMediaBytes(projectId, apiKey, accessToken, id);
      if (!media) {
        failed += 1;
        continue;
      }
      mkdirSync(dir, { recursive: true });
      for (const width of WIDTHS) {
        const base = sharp(media.bytes, { failOn: "none" }).rotate().resize({
          width,
          withoutEnlargement: true,
          fit: "inside",
        });
        await base.clone().webp({ quality: 72 }).toFile(resolve(dir, `w${width}.webp`));
        await base
          .clone()
          .jpeg({ quality: 78, mozjpeg: true })
          .toFile(resolve(dir, `w${width}.jpg`));
      }
      items[id] = { widths: [...WIDTHS], formats: ["webp", "jpeg"] };
      built += 1;
      console.log(`[prebuild-media] built ${id}`);
    } catch (err) {
      failed += 1;
      console.warn(`[prebuild-media] fail ${id}:`, err.message || err);
    }
  }

  // Drop dirs not in this run's target set (keeps deploy small; use --all to retain everything).
  if (!ALL) {
    const keep = new Set(Object.keys(items));
    for (const ent of readdirSync(OUT_DIR, { withFileTypes: true })) {
      if (!ent.isDirectory()) continue;
      if (keep.has(ent.name)) continue;
      rmSync(resolve(OUT_DIR, ent.name), { recursive: true, force: true });
    }
  }

  writeManifest(items);
  console.log(
    `[prebuild-media] done built=${built} skipped=${skipped} failed=${failed} manifest=${Object.keys(items).length}`,
  );
}

main().catch((err) => {
  console.warn("[prebuild-media] aborted:", err.message || err);
  process.exit(0);
});
