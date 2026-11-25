import { createFileRoute } from "@tanstack/react-router";
import { verifyFirebaseEditorRole } from "@/lib/security/firebase-auth-server";
import { applySecurityHeaders, jsonError } from "@/lib/security/headers";
import { checkRateLimitAsync, rateLimitHeaders, rateLimitKey } from "@/lib/security/rate-limit";
import {
  normalizeRevalidatePaths,
  revalidatePaths,
} from "@/lib/server/revalidate";

const PUBLISH_RATE_MAX = 10;

/**
 * Admin-only publish/refresh. Browser sends Firebase ID token only —
 * REVALIDATE_SECRET never leaves the server.
 *
 * POST /api/admin/publish
 * Authorization: Bearer <Firebase ID token>
 * Body: { "paths": "phase1" | string[], "extraPaths"?: string[] }
 *
 * Server uses the same revalidate engine as /api/revalidate (unchanged).
 */
export const Route = createFileRoute("/api/admin/publish")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rl = await checkRateLimitAsync(rateLimitKey(request, "admin-publish"), PUBLISH_RATE_MAX);
        if (!rl.ok) {
          return applySecurityHeaders(
            Response.json(
              { error: "طلبات كثيرة — حاول بعد دقيقة" },
              { status: 429, headers: rateLimitHeaders(rl, PUBLISH_RATE_MAX) },
            ),
          );
        }

        const auth = request.headers.get("authorization") ?? "";
        const match = /^Bearer\s+(.+)$/i.exec(auth);
        if (!match?.[1]) {
          return jsonError("غير مصرح — يلزم تسجيل الدخول", 401);
        }

        try {
          await verifyFirebaseEditorRole(match[1].trim());
        } catch (err) {
          const message = err instanceof Error ? err.message : "غير مصرح";
          return jsonError(message, 403);
        }

        let body: Record<string, unknown> = {};
        try {
          const parsed = await request.json();
          if (parsed && typeof parsed === "object") {
            body = parsed as Record<string, unknown>;
          }
        } catch {
          body = {};
        }

        const pathsInput = "paths" in body ? body.paths : "phase1";
        const basePaths = normalizeRevalidatePaths(pathsInput);
        const extraRaw = Array.isArray(body.extraPaths) ? body.extraPaths : [];
        const extraPaths = normalizeRevalidatePaths(extraRaw);
        const paths = [...new Set([...basePaths, ...extraPaths])];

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
              { headers: rateLimitHeaders(rl, PUBLISH_RATE_MAX) },
            ),
          );
        } catch (err) {
          console.error("[api/admin/publish]", err);
          const message = err instanceof Error ? err.message : "تعذّر تحديث الموقع";
          return jsonError(message, 503);
        }
      },
    },
  },
});
