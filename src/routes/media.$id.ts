import { createFileRoute } from "@tanstack/react-router";
import { isLikelyBotUserAgent } from "@/lib/server/bot-ua";
import { readFirestoreMedia } from "@/lib/server/media-firestore";
import {
  negotiateFormat,
  parseMediaTransform,
  transformMediaBytes,
} from "@/lib/server/media-transform";
import { applySecurityHeaders } from "@/lib/security/headers";
import { checkRateLimitAsync, rateLimitHeaders, rateLimitKey } from "@/lib/security/rate-limit";

const MEDIA_RATE_MAX = 180;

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
          const ua = request.headers.get("user-agent");
          const bot = isLikelyBotUserAgent(ua);

          // Bots: serve original bytes — skip sharp (dominant Fluid CPU since Nov 24).
          // Humans: resize/re-encode when ?w= / ?fm= requested.
          const skipTransform = bot || (!parsed.width && parsed.format === "original");

          let negotiatedFromAccept = false;
          let effectiveFormat = parsed.format;
          if (!skipTransform && parsed.format === "original" && parsed.width) {
            effectiveFormat = negotiateFormat(request.headers.get("accept"), "original");
            negotiatedFromAccept = effectiveFormat !== "original";
          }

          const transformed =
            skipTransform
              ? null
              : await transformMediaBytes({
                  id: params.id,
                  bytes: media.bytes,
                  contentType: media.contentType,
                  width: parsed.width,
                  format: effectiveFormat,
                });

          const body = transformed?.bytes ?? media.bytes;
          const contentType = transformed?.contentType ?? media.contentType;

          const headers: Record<string, string> = {
            "Content-Type": contentType,
            "Cache-Control": "public, max-age=31536000, immutable",
            "CDN-Cache-Control": "public, s-maxage=31536000, immutable",
            "Vercel-CDN-Cache-Control": "public, s-maxage=31536000, immutable",
            ...rateLimitHeaders(rl, MEDIA_RATE_MAX),
          };
          // Only Vary when Accept negotiated the format (explicit ?fm= must not fragment CDN).
          if (negotiatedFromAccept) {
            headers.Vary = "Accept";
          }

          return applySecurityHeaders(
            new Response(new Uint8Array(body), {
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
