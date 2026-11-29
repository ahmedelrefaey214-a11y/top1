import manifest from "@/lib/cms/optimized-media-manifest.json";

type ManifestItem = { widths: number[]; formats: string[] };
type Manifest = {
  version: number;
  generatedAt: string | null;
  widths: number[];
  items: Record<string, ManifestItem>;
};

const data = manifest as Manifest;

export function mediaIdFromPath(src: string): string | null {
  try {
    const path = src.startsWith("/")
      ? src.split("?")[0] || src
      : new URL(src, "https://www.top1markting.com").pathname;
    const m = path.match(/^\/media\/([a-zA-Z0-9_-]+)$/);
    return m?.[1] ?? null;
  } catch {
    return null;
  }
}

export function hasOptimizedMedia(id: string, width: number, format: "webp" | "jpeg"): boolean {
  const item = data.items[id];
  if (!item) return false;
  const fmt = format === "jpeg" ? "jpeg" : "webp";
  return item.widths.includes(width) && item.formats.includes(fmt);
}

/** Static public URL for a prebuilt variant, or null if missing. */
export function optimizedMediaUrl(
  src: string,
  width: number,
  format: "webp" | "jpeg",
): string | null {
  const id = mediaIdFromPath(src);
  if (!id || !hasOptimizedMedia(id, width, format)) return null;
  const ext = format === "jpeg" ? "jpg" : "webp";
  return `/optimized-media/${id}/w${width}.${ext}`;
}

export function optimizedMediaManifestStats() {
  return {
    generatedAt: data.generatedAt,
    count: Object.keys(data.items || {}).length,
    widths: data.widths,
  };
}
