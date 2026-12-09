/**
 * Minimal above-the-fold CSS for marketing shell + hero (RTL-safe).
 * Full stylesheet loads async after first paint — see RootShell.
 */
export const CRITICAL_CSS = `
html{scroll-behavior:smooth}
body{margin:0;font-family:Tajawal,system-ui,sans-serif;background:#fff;color:#0f172a;-webkit-font-smoothing:antialiased}
*,*:before,*:after{box-sizing:border-box}
.site-shell{display:flex;min-height:100vh;flex-direction:column;overflow-x:clip}
#main-content{flex:1}
.skip-link{position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden}
.skip-link:focus{left:1rem;top:1rem;z-index:100;width:auto;height:auto;padding:.5rem 1rem;background:#1149B0;color:#fff}
.container-page{width:100%;max-width:72rem;margin-inline:auto;padding-inline:1rem}
@media (min-width:768px){.container-page{padding-inline:1.5rem}}
.btn-primary{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;border-radius:.75rem;background:#1149B0;color:#fff;font-weight:600;padding:.75rem 1.25rem;text-decoration:none}
.btn-ghost{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;border-radius:.75rem;border:1px solid #e2e8f0;background:#fff;color:#0f172a;font-weight:600;padding:.75rem 1.25rem;text-decoration:none}
.text-gradient{background:linear-gradient(90deg,#1149B0,#0ea5e9);-webkit-background-clip:text;background-clip:text;color:transparent}
.skeleton-block{border-radius:.75rem;background:linear-gradient(90deg,#f1f5f9,#e2e8f0,#f1f5f9);background-size:200% 100%;animation:sk 1.2s ease-in-out infinite}
@keyframes sk{0%{background-position:100% 0}100%{background-position:-100% 0}}
`.replace(/\s+/g, " ").trim();
