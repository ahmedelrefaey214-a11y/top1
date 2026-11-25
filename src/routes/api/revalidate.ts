import { createFileRoute } from "@tanstack/react-router";
import {
  assertRevalidateAuthorized,
  normalizeRevalidatePaths,
  revalidatePaths,
} from "@/lib/server/revalidate";
import { applySecurityHeaders, jsonError } from "@/lib/security/headers";
import { checkRateLimitAsync, rateLimitHeaders, rateLimitKey } from "@/lib/security/rate-limit";

const REVALIDATE_RATE_MAX = 30;

/**
 * On-demand ISR revalidation for phase-1 public pages.
 * Does not modify admin UI — call manually or wire "Publish & Refresh" later.
 *
 * POST /api/revalidate
 * Authorization: Bearer <REVALIDATE_SECRET>
 * Body: { "paths": ["/ar","/ar/web-design-dubai"] } | { "paths": "phase1" }
 */
export const Route = createFileRoute("/api/revalidate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rl = await checkRateLimitAsync(rateLimitKey(request, "revalidate"), REVALIDATE_RATE_MAX);
        if (!rl.ok) {
          return applySecurityHeaders(
            Response.json(
              { error: "طلبات كثيرة — حاول لاحقاً" },
              { status: 429, headers: rateLimitHeaders(rl, REVALIDATE_RATE_MAX) },
            ),
          );
        }

        if (!assertRevalidateAuthorized(request)) {
          return jsonError("غير مصرح", 401);
        }

        let body: unknown = {};
        try {
          body = await request.json();
        } catch {
          body = {};
        }

        const pathsInput =
          body && typeof body === "object" && "paths" in body
            ? (body as { paths: unknown }).paths
            : "phase1";
        const paths = normalizeRevalidatePaths(pathsInput);
        if (paths.length === 0) {
          return jsonError("لا توجد مسارات صالحة لإعادة التحقق", 400);
        }

        try {
          const results = await revalidatePaths(paths, request.url);
          const failed = results.filter((r) => !r.ok).length;
          return applySecurityHeaders(
            Response.json(
              {
                ok: failed === 0,
                revalidated: results.length,
                failed,
                results,
              },
              { headers: rateLimitHeaders(rl, REVALIDATE_RATE_MAX) },
            ),
          );
        } catch (err) {
          console.error("[api/revalidate]", err);
          const message = err instanceof Error ? err.message : "تعذّر إعادة التحقق";
          return jsonError(message, 503);
        }
      },
    },
  },
});
