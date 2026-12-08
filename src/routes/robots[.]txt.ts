import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

import { absoluteSitemapUrl } from "@/lib/sitemap";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async () => {
        // User-agent: * uses Allow: / — never Disallow: / (that would blanket-block search AI bots).
        // Training crawlers (GPTBot, ChatGPT-User, ClaudeBot, anthropic-ai, CCBot): left allowed
        // under * — owner decision; no dedicated Allow/Disallow lines.
        // Search / GEO crawlers: explicit Allow (OAI-SearchBot, Claude-SearchBot, PerplexityBot).
        // Bytespider / Amazonbot: blocked — aggressive scrapers, not GEO search partners.
        // /media stays crawlable so Google can read X-Robots-Tag: noindex (never Disallow /media).
        const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /api/
Disallow: /api
Disallow: /advertise-with-us
Disallow: /rent-a-page

User-agent: OAI-SearchBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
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
