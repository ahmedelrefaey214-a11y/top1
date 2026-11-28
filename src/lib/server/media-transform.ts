export type MediaFormat = "avif" | "webp" | "jpeg" | "png" | "original";

const WIDTH_ALLOW = new Set([320, 480, 640, 768, 800, 960, 1200, 1600]);
const FORMAT_ALLOW = new Set<MediaFormat>(["avif", "webp", "jpeg", "png", "original"]);

/** In-memory transform cache (per server instance). Keyed by id+w+fm. */
const transformCache = new Map<string, { contentType: string; bytes: Buffer; at: number }>();
const CACHE_MAX = 96;

export function parseMediaTransform(requestUrl: string): {
  width?: number;
  format: MediaFormat;
} {
  let width: number | undefined;
  let format: MediaFormat = "original";
  try {
    const u = new URL(requestUrl);
    const wRaw = u.searchParams.get("w");
    if (wRaw) {
      const w = Number.parseInt(wRaw, 10);
      if (WIDTH_ALLOW.has(w)) width = w;
    }
    const fm = (u.searchParams.get("fm") || "").toLowerCase();
    if (FORMAT_ALLOW.has(fm as MediaFormat)) format = fm as MediaFormat;
  } catch {
    /* ignore */
  }
  return { width, format };
}

export function mediaTransformCacheKey(id: string, width: number | undefined, format: MediaFormat) {
  return `${id}|${width ?? "full"}|${format}`;
}

export function getCachedMediaTransform(key: string) {
  return transformCache.get(key) ?? null;
}

function putCache(key: string, value: { contentType: string; bytes: Buffer }) {
  if (transformCache.size >= CACHE_MAX) {
    const oldest = [...transformCache.entries()].sort((a, b) => a[1].at - b[1].at)[0];
    if (oldest) transformCache.delete(oldest[0]);
  }
  transformCache.set(key, { ...value, at: Date.now() });
}

/**
 * Resize/re-encode with sharp when a width or modern format is requested.
 * Returns null when no transform is needed or sharp is unavailable.
 */
export async function transformMediaBytes(opts: {
  id: string;
  bytes: Buffer;
  contentType: string;
  width?: number;
  format: MediaFormat;
}): Promise<{ contentType: string; bytes: Buffer } | null> {
  const needsWidth = typeof opts.width === "number";
  const needsFormat = opts.format !== "original";
  if (!needsWidth && !needsFormat) return null;

  const key = mediaTransformCacheKey(opts.id, opts.width, opts.format);
  const hit = getCachedMediaTransform(key);
  if (hit) return { contentType: hit.contentType, bytes: hit.bytes };

  let sharpMod: typeof import("sharp") | null = null;
  try {
    sharpMod = await import("sharp");
  } catch {
    return null;
  }
  const sharp = sharpMod.default;

  try {
    let pipeline = sharp(opts.bytes, { failOn: "none" }).rotate();
    if (needsWidth && opts.width) {
      pipeline = pipeline.resize({
        width: opts.width,
        withoutEnlargement: true,
        fit: "inside",
      });
    }

    let out: Buffer;
    let contentType = opts.contentType;
    switch (opts.format) {
      case "avif":
        out = await pipeline.avif({ quality: 55, effort: 4 }).toBuffer();
        contentType = "image/avif";
        break;
      case "webp":
        out = await pipeline.webp({ quality: 72 }).toBuffer();
        contentType = "image/webp";
        break;
      case "jpeg":
        out = await pipeline.jpeg({ quality: 78, mozjpeg: true }).toBuffer();
        contentType = "image/jpeg";
        break;
      case "png":
        out = await pipeline.png({ compressionLevel: 8 }).toBuffer();
        contentType = "image/png";
        break;
      default:
        // width-only: keep original codec when possible
        if (opts.contentType.includes("png")) {
          out = await pipeline.png({ compressionLevel: 8 }).toBuffer();
        } else if (opts.contentType.includes("webp")) {
          out = await pipeline.webp({ quality: 72 }).toBuffer();
        } else {
          out = await pipeline.jpeg({ quality: 78, mozjpeg: true }).toBuffer();
          contentType = "image/jpeg";
        }
        break;
    }

    const result = { contentType, bytes: out };
    putCache(key, result);
    return result;
  } catch (err) {
    console.error("[media-transform]", opts.id, err);
    return null;
  }
}

/** Prefer format from Accept when ?fm is omitted but ?w is set. */
export function negotiateFormat(acceptHeader: string | null, explicit: MediaFormat): MediaFormat {
  if (explicit !== "original") return explicit;
  const accept = acceptHeader || "";
  if (accept.includes("image/avif")) return "avif";
  if (accept.includes("image/webp")) return "webp";
  return "original";
}
