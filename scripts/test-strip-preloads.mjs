/** Smoke-test for strip-modulepreloads allowlist logic (mirrors src/lib/seo/strip-modulepreloads.ts). */
const CRITICAL =
  /\/assets\/(?:index-|vendor-react-dom-|rolldown-runtime-)[^"/]+$/;

function isCriticalModulePreload(href) {
  return CRITICAL.test(href);
}

function stripModulePreloads(html) {
  html = html.replace(/<link\b[^>]*\brel=["']modulepreload["'][^>]*>/gi, (tag) => {
    const href = /\bhref=["']([^"']+)["']/i.exec(tag)?.[1] || "";
    return isCriticalModulePreload(href) ? tag : "";
  });
  return html.replace(
    /preloads:\$R\[(\d+)\]=\[((?:[^[\]]|\[[^\]]*\])*)\]/g,
    (_full, id, inner) => {
      const files = [...String(inner).matchAll(/"([^"]+)"/g)]
        .map((m) => m[1])
        .filter(isCriticalModulePreload);
      return `preloads:$R[${id}]=[${files.map((x) => `"${x}"`).join(",")}]`;
    },
  );
}

const html = [
  '<link rel="modulepreload" href="/assets/index-abc.js"/>',
  '<link rel="modulepreload" href="/assets/seo-overlays-x.js"/>',
  '<link rel="modulepreload" href="/assets/vendor-react-dom-y.js"/>',
  '<link rel="modulepreload" href="/assets/LocaleProvider-z.js"/>',
  '<link rel="modulepreload" href="/assets/ar.index-w.js"/>',
  'preloads:$R[4]=["/assets/index-abc.js","/assets/seo-overlays-x.js","/assets/vendor-react-dom-y.js","/assets/LocaleProvider-z.js","/assets/ar.index-w.js"]',
].join("");

const out = stripModulePreloads(html);
const pass =
  !out.includes("seo-overlays") &&
  !out.includes("LocaleProvider") &&
  !out.includes("ar.index") &&
  out.includes("index-abc") &&
  out.includes("vendor-react-dom");

console.log(out);
console.log(pass ? "PASS" : "FAIL");
process.exit(pass ? 0 : 1);
