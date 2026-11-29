/**
 * List Firestore media documents via API key (metadata only).
 * Usage: node scripts/list-media.mjs
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvFile() {
  const path = resolve(process.cwd(), ".env");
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

const projectId =
  process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || "";
const apiKey = process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY || "";

if (!projectId || !apiKey) {
  console.error("Missing FIREBASE_PROJECT_ID / FIREBASE_API_KEY");
  process.exit(1);
}

let pageToken = "";
let n = 0;
let bytes = 0;
const ids = [];

do {
  const params = new URLSearchParams({
    pageSize: "100",
    key: apiKey,
    "mask.fieldPaths": "contentType",
  });
  params.append("mask.fieldPaths", "size");
  params.append("mask.fieldPaths", "folder");
  params.append("mask.fieldPaths", "fileName");
  if (pageToken) params.set("pageToken", pageToken);

  const url =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
    `/databases/(default)/documents/media?${params}`;
  console.error("fetching page…", n);
  const res = await fetch(url);
  const data = await res.json();
  if (!res.ok) {
    console.error(JSON.stringify(data).slice(0, 500));
    process.exit(1);
  }
  for (const doc of data.documents || []) {
    const id = doc.name.split("/").pop();
    const size = Number(doc.fields?.size?.integerValue || 0);
    n += 1;
    bytes += size;
    ids.push({
      id,
      size,
      ct: doc.fields?.contentType?.stringValue || "",
      folder: doc.fields?.folder?.stringValue || "",
      fileName: doc.fields?.fileName?.stringValue || "",
    });
  }
  pageToken = data.nextPageToken || "";
} while (pageToken);

console.log(JSON.stringify({ count: n, totalBytes: bytes, ids }, null, 2));
