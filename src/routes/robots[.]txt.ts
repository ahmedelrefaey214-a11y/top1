import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

import { absoluteSitemapUrl } from "@/lib/sitemap";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async () => {
        // GEO / AI answer engines: allow GPTBot, ClaudeBot, ChatGPT-User, anthropic-ai, CCBot, PerplexityBot.
        // Keep aggressive scrapers blocked (Bytespider, Amazonbot).
        // /media is crawlable so Google can read X-Robots-Tag: noindex (Disallow would hide the tag).
        const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /api/
Disallow: /api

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
