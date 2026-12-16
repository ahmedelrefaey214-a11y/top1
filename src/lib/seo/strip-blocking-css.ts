/**
 * Vite/TanStack still emit a sync <link rel="stylesheet"> for the main CSS entry.
 * Above-the-fold paint uses CRITICAL_CSS + a deferred injector in RootShell; the
 * sync tag must be removed so it never blocks LCP. Keep <noscript> stylesheets.
 */
export function stripRenderBlockingStylesheets(html: string): string {
  const noscriptBlocks: string[] = [];
  const withPlaceholders = html.replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, (block) => {
    noscriptBlocks.push(block);
    return `<!--__NOSCRIPT_BLOCK_${noscriptBlocks.length - 1}-->`;
  });

  const stripped = withPlaceholders.replace(
    /<link\b[^>]*\brel=["']stylesheet["'][^>]*>/gi,
    (tag) => (/\bmedia=["']print["']/i.test(tag) ? tag : ""),
  );

  return stripped.replace(/<!--__NOSCRIPT_BLOCK_(\d+)-->/g, (_, index) => {
    return noscriptBlocks[Number(index)] ?? "";
  });
}
