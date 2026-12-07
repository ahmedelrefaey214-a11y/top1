import { phase1PublicPaths, isDynamicPath } from "@/lib/seo/isr-paths";
import { resolvePublicSiteUrl, SITE_PRODUCTION_URL } from "@/lib/site-config";

function revalidateSecret(): string {
  return (
    process.env.REVALIDATE_SECRET?.trim() ||
    process.env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim() ||
    ""
  );
}

function siteOrigin(requestUrl?: string): string {
  const fromEnv = resolvePublicSiteUrl(process.env.VITE_SITE_URL || SITE_PRODUCTION_URL);
  if (fromEnv) return fromEnv;
  if (requestUrl) {
    try {
      return new URL(requestUrl).origin;
    } catch {
      /* ignore */
    }
  }
  return SITE_PRODUCTION_URL;
}

export function assertRevalidateAuthorized(request: Request): boolean {
  const secret = revalidateSecret();
  if (!secret) return false;
  const auth = request.headers.get("authorization") || "";
  const bearer = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const headerSecret = request.headers.get("x-revalidate-secret")?.trim() || "";
  return bearer === secret || headerSecret === secret;
}

export function normalizeRevalidatePaths(input: unknown): string[] {
  if (input === "phase1" || input === "all") {
    return phase1PublicPaths();
  }
  if (!Array.isArray(input)) return [];
  const out: string[] = [];
  for (const raw of input) {
    if (typeof raw !== "string") continue;
    let path = raw.trim();
    if (!path.startsWith("/")) path = `/${path}`;
    path = path.replace(/\/+$/, "") || "/";
    if (isDynamicPath(path)) continue;
    out.push(path);
  }
  return [...new Set(out)];
}

/**
 * Vercel on-demand ISR: GET/HEAD the path with `x-prerender-revalidate: <bypassToken>`.
 * @see https://nitro.build/deploy/providers/vercel#on-demand-incremental-static-regeneration-isr
 */
export async function revalidatePaths(
  paths: string[],
  requestUrl?: string,
): Promise<{ path: string; ok: boolean; status: number }[]> {
  const secret = revalidateSecret();
  if (!secret) {
    throw new Error("REVALIDATE_SECRET is not configured");
  }
  const origin = siteOrigin(requestUrl);
  const results: { path: string; ok: boolean; status: number }[] = [];

  for (const path of paths) {
    const url = `${origin}${path}`;
    try {
      const res = await fetch(url, {
        method: "HEAD",
        headers: {
          "x-prerender-revalidate": secret,
        },
        redirect: "manual",
      });
      // Some setups only accept GET for revalidate.
      if (res.status === 405 || res.status === 501) {
        const getRes = await fetch(url, {
          method: "GET",
          headers: {
            "x-prerender-revalidate": secret,
          },
          redirect: "manual",
        });
        results.push({ path, ok: getRes.ok || getRes.status === 200, status: getRes.status });
      } else {
        results.push({ path, ok: res.ok || res.status === 200, status: res.status });
      }
    } catch {
      results.push({ path, ok: false, status: 0 });
    }
  }

  return results;
}
