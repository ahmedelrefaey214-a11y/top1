import { createFileRoute } from "@tanstack/react-router";
import { readFirestoreMedia } from "@/lib/server/media-firestore";
import { applySecurityHeaders } from "@/lib/security/headers";
import { checkRateLimitAsync, rateLimitHeaders, rateLimitKey } from "@/lib/security/rate-limit";

const MEDIA_RATE_MAX = 180;

/**
 * Fallback original bytes only — no sharp at request time.
 * Optimized variants are prebuilt to /public/optimized-media via scripts/prebuild-media.mjs.
 */
export const Route = createFileRoute("/media/$id")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const rl = await checkRateLimitAsync(rateLimitKey(request, "media"), MEDIA_RATE_MAX);
        if (!rl.ok) {
          return applySecurityHeaders(
            new Response("Too Many Requests", {
              status: 429,
              headers: rateLimitHeaders(rl, MEDIA_RATE_MAX),
            }),
          );
        }

        try {
          const media = await readFirestoreMedia(params.id);
          if (!media) {
            return applySecurityHeaders(
              new Response("Not Found", {
                status: 404,
                headers: { "X-Robots-Tag": "noindex, nofollow" },
              }),
            );
          }

          const headers: Record<string, string> = {
            "Content-Type": media.contentType,
            "Cache-Control": "public, max-age=31536000, immutable",
            "CDN-Cache-Control": "public, s-maxage=31536000, immutable",
            "Vercel-CDN-Cache-Control": "public, s-maxage=31536000, immutable",
            // Binary asset URLs — never treat as indexable documents
            "X-Robots-Tag": "noindex, nofollow",
            ...rateLimitHeaders(rl, MEDIA_RATE_MAX),
          };

          return applySecurityHeaders(
            new Response(new Uint8Array(media.bytes), {
              status: 200,
              headers,
            }),
          );
        } catch (err) {
          console.error("[media]", err);
          return applySecurityHeaders(new Response("Error", { status: 500 }));
        }
      },
    },
  },
});
