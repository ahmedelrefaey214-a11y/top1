/**
 * Critical-path JS only — everything else must not get <link rel="modulepreload">.
 * TanStack Start embeds route `preloads` in the SSR stream; we strip both the
 * link tags and the embedded preload arrays so heavy chunks are not treated as critical.
 */
const CRITICAL_PRELOAD =
  /\/assets\/(?:index-|vendor-react-dom-|rolldown-runtime-)[^"/]+$/;

export function isCriticalModulePreload(href: string): boolean {
  return CRITICAL_PRELOAD.test(href);
}

/** Remove non-critical modulepreload <link> tags from HTML. */
export function stripModulePreloadLinkTags(html: string): string {
  return html.replace(/<link\b[^>]*\brel=["']modulepreload["'][^>]*>/gi, (tag) => {
    const href = /\bhref=["']([^"']+)["']/i.exec(tag)?.[1] ?? "";
    return isCriticalModulePreload(href) ? tag : "";
  });
}

/**
 * Rewrite TanStack `preloads:$R[n]=["/assets/..."]` arrays so only critical
 * assets remain (stops the client from prioritizing seo-overlays / locale crumbs).
 */
export function stripEmbeddedRoutePreloads(html: string): string {
  return html.replace(/preloads:\$R\[(\d+)\]=\[((?:[^[\]]|\[[^\]]*\])*)\]/g, (_full, id, inner) => {
    const files = [...String(inner).matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    const kept = files.filter((f) => isCriticalModulePreload(f));
    const serialized = kept.map((f) => `"${f}"`).join(",");
    return `preloads:$R[${id}]=[${serialized}]`;
  });
}

export function stripNonCriticalModulePreloads(html: string): string {
  return stripEmbeddedRoutePreloads(stripModulePreloadLinkTags(html));
}
