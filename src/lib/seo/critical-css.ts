/**
 * Above-the-fold CSS for marketing shell + home/landing hero (RTL-safe).
 * Sized to prevent CLS when the full async stylesheet arrives.
 */
export const CRITICAL_CSS = `
html{scroll-behavior:smooth}
@font-face{font-family:"IBM Plex Sans Arabic";font-style:normal;font-weight:400;font-display:swap;src:url("/fonts/ibm-plex-sans-arabic-400-arabic.woff2") format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+0870-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC}
@font-face{font-family:"IBM Plex Sans Arabic";font-style:normal;font-weight:400;font-display:swap;src:url("/fonts/ibm-plex-sans-arabic-400-latin.woff2") format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"IBM Plex Sans Arabic";font-style:normal;font-weight:700;font-display:swap;src:url("/fonts/ibm-plex-sans-arabic-700-arabic.woff2") format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+0870-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC}
@font-face{font-family:"IBM Plex Sans Arabic";font-style:normal;font-weight:700;font-display:swap;src:url("/fonts/ibm-plex-sans-arabic-700-latin.woff2") format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"IBM Plex Sans Arabic Fallback";src:local("Segoe UI"),local("Tahoma"),local("Arial");size-adjust:90.15%;ascent-override:120.91%;descent-override:46.59%;line-gap-override:0%}
body{margin:0;font-family:"IBM Plex Sans Arabic","IBM Plex Sans Arabic Fallback",system-ui,sans-serif;background:#f7f6f3;color:#0f172a;-webkit-font-smoothing:antialiased;line-height:1.5;font-size:1.0625rem}
p{line-height:1.7}
html[dir=rtl] body *{letter-spacing:0!important}
*,*:before,*:after{box-sizing:border-box}
.site-shell{display:flex;min-height:100vh;flex-direction:column;overflow-x:clip}
#main-content{flex:1;min-width:0}
.container-page{width:100%;max-width:72rem;margin-inline:auto;padding-inline:1rem}
@media (min-width:768px){.container-page{padding-inline:1.5rem}}
.site-header{position:sticky;top:0;z-index:50;width:100%;padding:.65rem .7rem .35rem;background:#f7f6f3}
.site-header .container-page,.site-header-bar{display:flex;align-items:center;justify-content:space-between;gap:.65rem;min-height:3.35rem;padding:.3rem .4rem .3rem .65rem;border:1px solid rgba(17,28,54,.08);border-radius:1.3rem;background:rgba(255,255,255,.92)}
.site-header-brand{display:flex;align-items:center;min-width:0;flex-shrink:0}
.site-header-brand picture{display:block}
.site-header-brand img{display:block;height:2.25rem;width:2.925rem;max-width:7.75rem;object-fit:contain}
.site-header-nav{display:none}
.site-header-actions{display:flex;align-items:center;gap:.35rem}
.site-header-cta{display:inline-flex;align-items:center;justify-content:center;min-height:2.45rem;padding:.45rem 1rem;font-size:.875rem;white-space:nowrap}
a.lang-switch{display:grid;place-items:center;min-width:2.35rem;height:2.35rem;padding:0 .6rem;font-size:.72rem;font-weight:800;line-height:1;text-decoration:none}
.site-header-menu{display:grid;place-items:center;width:2.45rem;height:2.45rem;padding:0;border:0;background:transparent}
.site-header+div{position:fixed;inset:0;z-index:40}
.site-header+div+[role=dialog]{position:fixed;top:4.7rem;inset-inline:0;z-index:45}
.site-header+div[class*="opacity-0"],.site-header+div+[role=dialog][class*="opacity-0"]{opacity:0;pointer-events:none}
@media (min-width:640px){.site-header-brand img{height:2.5rem;width:3.246rem;max-width:8.75rem}}
@media (min-width:1024px){.site-header{padding:.75rem 1rem .4rem}.site-header .container-page,.site-header-bar{min-height:3.7rem}.site-header-nav{display:flex;align-items:center;justify-content:center;gap:.25rem;flex:1 1 auto}.site-header-menu{display:none}}
.hero-studio .container-page{max-width:80rem}
.markets-serve-wrap{display:flex;flex-direction:column;gap:.4rem}
.hero-markets-serve{margin:.4rem 0 0}
.markets-serve{display:inline-flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin:0;padding:0;list-style:none}
.markets-serve-item{display:inline-flex;align-items:center;gap:.4rem;padding:.35rem .75rem;border:1px solid transparent;border-radius:999px;font-size:.75rem;font-weight:700}
.markets-serve-flag{display:block;width:1.2rem;height:.8rem;flex-shrink:0;object-fit:cover}
.markets-serve-cities{margin:0;font-size:.75rem;line-height:1.7}
@media (max-width:767px){.hero-markets-serve{align-items:center}.hero-studio-copy .markets-serve{justify-content:center;flex-wrap:nowrap;gap:.35rem}}
@media (max-width:639px){.hero-studio-actions{flex-direction:column;align-items:stretch}.hero-studio-actions .btn-primary,.hero-studio-actions .btn-ghost{width:100%;justify-content:center}}
.hero-bg{position:relative;background:#f7f6f3}
.hero-studio{padding-block:.7rem .55rem}
.hero-bg .container-page{padding-top:.85rem;padding-bottom:1.1rem}
.hero-studio-grid{display:grid;gap:clamp(1.5rem,4vw,2.75rem);align-items:center}
.hero-studio-visual{order:-1;min-width:0;border-radius:1rem;overflow:hidden;background:#f8fafc}
.hero-studio-copy{order:1;max-width:36rem;min-width:0}
@media (min-width:1024px){
.hero-studio-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1.5rem}
.hero-studio-copy{order:1;max-width:none}
.hero-studio-desc{max-width:none}
.hero-studio-visual{order:2}
}
@media (max-width:767px){.hero-studio-copy{margin-inline:auto;text-align:center}}
.hero-studio-brand{margin:0;font-size:clamp(1.5rem,3vw,2rem);font-weight:800;line-height:1.05}
.hero-studio-title,.hero-bg h1,h1.text-3xl{margin:.5rem 0 0;font-size:clamp(1.75rem,3.8vw,2.75rem);line-height:1.2;font-weight:800;letter-spacing:-.025em}
.hero-studio-title-line{display:block;margin-top:.2rem}
.hero-studio-desc,.hero-bg .text-lg,p.text-lg{margin:.75rem 0 0;max-width:32rem;font-size:clamp(1rem,1.6vw,1.125rem);line-height:1.75;color:#475569}
.text-muted-foreground{color:#475569}
.leading-relaxed{line-height:1.7}
@media (min-width:1024px){.hero-studio-copy{max-width:none}.hero-studio-desc{max-width:none}}
.hero-studio-copy .mt-4{margin-top:1rem}
.hero-studio-actions{margin-top:1.1rem;display:flex;flex-wrap:wrap;gap:.75rem}
.hero-studio-photo{width:100%;aspect-ratio:16/9;overflow:hidden}
.hero-studio-photo-img,.hero-studio-photo img{width:100%;height:100%;object-fit:cover;display:block}
.btn-primary{display:inline-flex;align-items:center;justify-content:center;gap:.625rem;border-radius:999px;background:#1149B0;color:#fff;font-weight:700;font-size:1rem;padding:.875rem 1.75rem;text-decoration:none}
.btn-ghost{display:inline-flex;align-items:center;justify-content:center;gap:.625rem;border-radius:999px;border:1.5px solid #e2e8f0;background:#fff;color:#0f172a;font-weight:600;font-size:1rem;padding:.875rem 1.75rem;text-decoration:none}
.site-header .site-header-cta{min-height:2.45rem;padding:.45rem 1rem;font-size:.875rem;font-weight:600;white-space:nowrap}
.text-gradient{background:linear-gradient(90deg,#1149B0,#0ea5e9);-webkit-background-clip:text;background-clip:text;color:transparent}
.skeleton-block{border-radius:.75rem;background:linear-gradient(90deg,#f1f5f9,#e2e8f0,#f1f5f9);background-size:200% 100%;animation:sk 1.2s ease-in-out infinite}
@keyframes sk{0%{background-position:100% 0}100%{background-position:-100% 0}}
.hero-bg .mt-5{margin-top:1.25rem}
.hero-bg .mt-5>*+*,.hero-bg .space-y-3>*+*{margin-top:.75rem}
.hero-bg .mt-8{margin-top:2rem}
.hero-bg .max-w-3xl{max-width:48rem}
.home-below-hero,footer, .home-marquee-wrap{content-visibility:auto;contain-intrinsic-size:auto 720px}
`.replace(/\s+/g, " ").trim();
