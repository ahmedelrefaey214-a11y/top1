/**
 * Above-the-fold CSS for marketing shell + hero/landing first paint (RTL-safe).
 * Must cover layout metrics that async full CSS would otherwise shift (CLS).
 * Full stylesheet loads async after first paint — see RootShell.
 */
export const CRITICAL_CSS = `
html{scroll-behavior:smooth}
body{margin:0;font-family:Tajawal,Tahoma,system-ui,sans-serif;background:#fff;color:#0f172a;-webkit-font-smoothing:antialiased;line-height:1.5}
*,*:before,*:after{box-sizing:border-box}
.site-shell{display:flex;min-height:100vh;flex-direction:column;overflow-x:clip}
#main-content{flex:1;min-width:0}
.skip-link{position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden}
.skip-link:focus{left:1rem;top:1rem;z-index:100;width:auto;height:auto;padding:.5rem 1rem;background:#1149B0;color:#fff}
.container-page{width:100%;max-width:72rem;margin-inline:auto;padding-inline:1rem}
@media (min-width:768px){.container-page{padding-inline:1.5rem}}
.site-header{position:relative;z-index:40;width:100%;border-bottom:1px solid #e2e8f0;background:rgba(255,255,255,.95)}
.site-header .container-page{display:flex;align-items:center;justify-content:space-between;gap:.75rem;height:3.75rem}
@media (min-width:1024px){.site-header .container-page{height:4.25rem}}
.hero-bg{position:relative;background:linear-gradient(180deg,#f8fbff 0%,#fff 70%)}
.hero-bg .container-page{padding-top:2rem;padding-bottom:3.5rem}
.hero-studio-title,.hero-bg h1,h1.text-3xl{font-size:1.875rem;line-height:1.2;font-weight:700;letter-spacing:-.025em;margin:0}
@media (min-width:768px){.hero-studio-title,.hero-bg h1,h1.text-3xl{font-size:3rem}}
.hero-bg .text-lg,p.text-lg{font-size:1.125rem;line-height:1.625;color:#475569;margin:0}
.hero-bg .mt-5{margin-top:1.25rem}
.hero-bg .mt-5>*+*{margin-top:.75rem}
.hero-bg .mt-8{margin-top:2rem}
.hero-bg .max-w-3xl{max-width:48rem}
.btn-primary{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;border-radius:.75rem;background:#1149B0;color:#fff;font-weight:600;padding:.75rem 1.25rem;text-decoration:none}
.btn-ghost{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;border-radius:.75rem;border:1px solid #e2e8f0;background:#fff;color:#0f172a;font-weight:600;padding:.75rem 1.25rem;text-decoration:none}
.text-gradient{background:linear-gradient(90deg,#1149B0,#0ea5e9);-webkit-background-clip:text;background-clip:text;color:transparent}
.skeleton-block{border-radius:.75rem;background:linear-gradient(90deg,#f1f5f9,#e2e8f0,#f1f5f9);background-size:200% 100%;animation:sk 1.2s ease-in-out infinite}
@keyframes sk{0%{background-position:100% 0}100%{background-position:-100% 0}}
.hero-studio-visual,.hero-studio-photo{aspect-ratio:16/9;width:100%;max-width:100%}
.hero-studio-photo-img{width:100%;height:100%;object-fit:cover;display:block}
`.replace(/\s+/g, " ").trim();
