/**
 * Build gate: fail if public CMS/source copy still contains discount offers
 * or sentences cut off after the earlier discount strip.
 */
import { createSign } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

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
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env) || !process.env[key]) process.env[key] = value;
  }
}
loadEnvFile();

const errors = [];

function plain(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function scanText(label, text) {
  const value = plain(text);
  if (!value) return;
  if (/خصم/.test(value)) errors.push(`${label}: خصم`);
  if (/\bdiscounts?\b|\bdiscounted\b/i.test(value)) errors.push(`${label}: discount`);
  if (/،\s*مع\./.test(value)) errors.push(`${label}: truncated «، مع.»`);
  if (/\.\s*و\./.test(value)) errors.push(`${label}: truncated «. و.»`);
  if (/،\./.test(value)) errors.push(`${label}: truncated «،.»`);
  if (/(?:^|[\s،])على\./.test(value)) errors.push(`${label}: truncated «على.»`);
}

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path, acc);
    else if (/\.(ts|tsx|json)$/.test(name)) acc.push(path);
  }
  return acc;
}

for (const file of walk(resolve(ROOT, "src"))) {
  if (file.includes(`${join("src", "lib", "seo", "blog-title.ts")}`)) continue;
  const text = readFileSync(file, "utf8");
  if (/خصم/.test(text) || /\bdiscounts?\b|\bdiscounted\b/i.test(text)) {
    scanText(file.replace(ROOT + "\\", "").replace(ROOT + "/", ""), text);
  }
}

function b64url(input) {
  return Buffer.from(input).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function cmsDocs() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) {
    errors.push("FIREBASE_SERVICE_ACCOUNT_JSON missing; cannot verify public CMS copy");
    return [];
  }
  const sa = JSON.parse(raw);
  sa.private_key = String(sa.private_key).replace(/\\n/g, "\n");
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
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }),
  });
  const tokenJson = await tokenRes.json();
  if (!tokenJson.access_token) throw new Error("Firebase token failed");
  const token = tokenJson.access_token;
  const collections = ["blog_posts", "services", "portfolio", "pages", "faqs"];
  const docs = [];
  for (const collection of collections) {
    let pageToken = "";
    do {
      const qs = new URLSearchParams({ pageSize: "20" });
      if (pageToken) qs.set("pageToken", pageToken);
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(sa.project_id)}/databases/(default)/documents/${collection}?${qs}`;
      const res = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (!res.ok) throw new Error(`${collection}: ${JSON.stringify(data)}`);
      for (const doc of data.documents || []) docs.push({ collection, doc });
      pageToken = data.nextPageToken || "";
    } while (pageToken);
  }
  return docs;
}

function fieldStrings(fields, prefix = "") {
  const out = [];
  for (const [key, value] of Object.entries(fields || {})) {
    if (value?.stringValue != null) out.push([`${prefix}${key}`, value.stringValue]);
    else if (value?.mapValue?.fields) out.push(...fieldStrings(value.mapValue.fields, `${prefix}${key}.`));
    else if (value?.arrayValue?.values) {
      value.arrayValue.values.forEach((item, index) => {
        if (item.stringValue != null) out.push([`${prefix}${key}[${index}]`, item.stringValue]);
        else if (item.mapValue?.fields) out.push(...fieldStrings(item.mapValue.fields, `${prefix}${key}[${index}].`));
      });
    }
  }
  return out;
}

const docs = await cmsDocs();
for (const { collection, doc } of docs) {
  const id = doc.name.split("/").pop();
  const slug = doc.fields?.slug?.stringValue || id;
  if (collection === "blog_posts" && slug !== slug.toLowerCase()) {
    errors.push(`blog_posts/${id}: slug is not lowercase (${slug})`);
  }
  for (const [key, value] of fieldStrings(doc.fields)) {
    if (/^(id|status|createdAt|updatedAt|publishedAt|order|featured|slug)$/i.test(key)) {
      if (key === "slug") scanText(`${collection}/${slug}/${key}`, value);
      continue;
    }
    scanText(`${collection}/${slug}/${key}`, value);
  }
}

if (errors.length) {
  console.error(`[check-public-copy] ${errors.length} issue(s)`);
  for (const error of errors.slice(0, 80)) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(`[check-public-copy] ok docs=${docs.length}`);
