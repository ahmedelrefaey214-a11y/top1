import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

import { absoluteSitemapUrl } from "@/lib/sitemap";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async () => {
        // AI search crawlers (GEO answers in search UIs): explicit Allow — do not rely on silence.
        // Training crawlers (GPTBot, ChatGPT-User, ClaudeBot, anthropic-ai, CCBot): untouched here;
        // their policy is a separate owner decision (currently covered only by User-agent: *).
        // Bytespider / Amazonbot: blocked — aggressive scrapers, not GEO search partners.
        // /media stays crawlable so Google can read X-Robots-Tag: noindex (never Disallow /media).
        const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /api/
Disallow: /api

User-agent: OAI-SearchBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Bytespider
Disallow: /

User-agent: Amazonbot
Disallow: /

Sitemap: ${absoluteSitemapUrl("/sitemap.xml")}
`;
        return new Response(body, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=86400, s-maxage=86400",
          },
        });
      },
    },
  },
});
