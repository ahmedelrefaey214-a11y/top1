import { createFileRoute } from "@tanstack/react-router";
import { readFirestoreMedia } from "@/lib/server/media-firestore";
import {
  negotiateFormat,
  parseMediaTransform,
  transformMediaBytes,
} from "@/lib/server/media-transform";
import { applySecurityHeaders } from "@/lib/security/headers";
import { checkRateLimitAsync, rateLimitHeaders, rateLimitKey } from "@/lib/security/rate-limit";

const MEDIA_RATE_MAX = 240;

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
            return applySecurityHeaders(new Response("Not Found", { status: 404 }));
          }

          const parsed = parseMediaTransform(request.url);
          // Explicit ?fm= wins; otherwise when ?w= is set, negotiate AVIF/WebP from Accept.
          const effectiveFormat =
            parsed.format !== "original"
              ? parsed.format
              : parsed.width
                ? negotiateFormat(request.headers.get("accept"), "original")
                : "original";

          const transformed = await transformMediaBytes({
            id: params.id,
            bytes: media.bytes,
            contentType: media.contentType,
            width: parsed.width,
            format: effectiveFormat,
          });

          const body = transformed?.bytes ?? media.bytes;
          const contentType = transformed?.contentType ?? media.contentType;

          return applySecurityHeaders(
            new Response(new Uint8Array(body), {
              status: 200,
              headers: {
                "Content-Type": contentType,
                "Cache-Control": "public, max-age=31536000, immutable",
                "Vary": "Accept",
                ...rateLimitHeaders(rl, MEDIA_RATE_MAX),
              },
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
