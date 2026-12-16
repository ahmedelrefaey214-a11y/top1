import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { applySecurityHeaders } from "./lib/security/headers";
import { legacyToArabicPath } from "./lib/i18n/locale-path";
import { PERMANENT_REDIRECTS } from "./lib/seo/permanent-redirects";
import { stripNonCriticalModulePreloads } from "./lib/seo/strip-modulepreloads";
import { stripRenderBlockingStylesheets } from "./lib/seo/strip-blocking-css";
import { normalizeSeoHtml } from "./lib/seo/seo-html";
import { saLegacyTarget } from "./lib/seo/sa-legacy-redirects";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

function permanentRedirect(to: string): Response {
  return applySecurityHeaders(
    new Response(null, {
      status: 301,
      headers: {
        Location: to,
        "Cache-Control": "public, max-age=86400",
      },
    }),
  );
}

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!body.includes('"unhandled":true') || !body.includes('"message":"HTTPError"')) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return applySecurityHeaders(
    new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    }),
  );
}

/** Drop non-critical modulepreload so seo-overlays / locale crumbs are not treated as LCP-critical. */
async function maybeStripModulePreloads(response: Response, pathname: string): Promise<Response> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html") || response.status >= 400) return response;
  // Avoid buffering streamed responses that are not fully HTML yet when possible —
  // marketing HTML from Nitro is complete bodies in practice on Vercel.
  const html = await response.text();
  const next = normalizeSeoHtml(
    stripRenderBlockingStylesheets(stripNonCriticalModulePreloads(html)),
    pathname,
  );
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(next, { status: response.status, statusText: response.statusText, headers });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      const path = url.pathname.replace(/\/+$/, "") || "/";
      const saTarget = saLegacyTarget(path);
      if (saTarget) {
        return permanentRedirect(`${saTarget}${url.search}`);
      }
      const redirectTo = PERMANENT_REDIRECTS[path] ?? PERMANENT_REDIRECTS[url.pathname];
      if (redirectTo) {
        return permanentRedirect(`${redirectTo}${url.search}`);
      }

      // Locale URLs never end in a slash: `/ar/` → `/ar`, `/en/blog/` → `/en/blog`
      // (the router would otherwise answer with a temporary 307).
      if (
        (url.pathname.startsWith("/ar/") || url.pathname.startsWith("/en/")) &&
        url.pathname.endsWith("/")
      ) {
        return permanentRedirect(`${url.pathname.replace(/\/+$/, "")}${url.search}`);
      }

      // Legacy unprefixed public URLs → /ar/...
      const arabicPath = legacyToArabicPath(url.pathname);
      if (arabicPath) {
        if (url.pathname !== arabicPath) {
          return permanentRedirect(`${arabicPath}${url.search}`);
        }
      }

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const normalized = await normalizeCatastrophicSsrResponse(response);
      return applySecurityHeaders(await maybeStripModulePreloads(normalized, path));
    } catch (error) {
      console.error(error);
      return applySecurityHeaders(
        new Response(renderErrorPage(), {
          status: 500,
          headers: { "content-type": "text/html; charset=utf-8" },
        }),
      );
    }
  },
};
