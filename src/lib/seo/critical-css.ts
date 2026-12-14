/**
 * Above-the-fold CSS for marketing shell + home/landing hero (RTL-safe).
 * Sized to prevent CLS when the full async stylesheet arrives.
 */
export const CRITICAL_CSS = `
html{scroll-behavior:smooth}
@font-face{font-family:"Tajawal Fallback";src:local("Tahoma"),local("Segoe UI"),local("Arial");size-adjust:100%;ascent-override:64.3%;descent-override:35.7%;line-gap-override:20%}
body{margin:0;font-family:Tajawal,"Tajawal Fallback",Tahoma,system-ui,sans-serif;background:#fff;color:#0f172a;-webkit-font-smoothing:antialiased;line-height:1.5;font-size:1.0625rem}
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
.hero-studio-grid{display:grid;gap:clamp(1.5rem,4vw,2.75rem);align-items:center}
.hero-studio-visual{order:-1;min-width:0;border-radius:1rem;overflow:hidden;background:#f8fafc}
.hero-studio-copy{order:1;max-width:36rem;min-width:0}
@media (min-width:1024px){
.hero-studio-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(2.5rem,5vw,4rem)}
.hero-studio-copy{order:1}
.hero-studio-visual{order:2}
}
@media (max-width:767px){.hero-studio-copy{margin-inline:auto;text-align:center}}
.hero-studio-brand{margin:0;font-size:clamp(1.5rem,3vw,2rem);font-weight:800;line-height:1.05}
.hero-studio-title,.hero-bg h1,h1.text-3xl{margin:.75rem 0 0;font-size:clamp(1.75rem,3.8vw,2.75rem);line-height:1.2;font-weight:800;letter-spacing:-.025em}
.hero-studio-title-line{display:block;margin-top:.2rem}
.hero-studio-desc,.hero-bg .text-lg,p.text-lg{margin:1.1rem 0 0;max-width:32rem;font-size:clamp(1rem,1.6vw,1.125rem);line-height:1.75;color:#475569}
.hero-studio-actions{margin-top:1.75rem;display:flex;flex-wrap:wrap;gap:.75rem}
.hero-studio-photo{width:100%;aspect-ratio:16/9;overflow:hidden}
.hero-studio-photo-img,.hero-studio-photo img{width:100%;height:100%;object-fit:cover;display:block}
.btn-primary{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;border-radius:.75rem;background:#1149B0;color:#fff;font-weight:600;padding:.75rem 1.25rem;text-decoration:none}
.btn-ghost{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;border-radius:.75rem;border:1px solid #e2e8f0;background:#fff;color:#0f172a;font-weight:600;padding:.75rem 1.25rem;text-decoration:none}
.text-gradient{background:linear-gradient(90deg,#1149B0,#0ea5e9);-webkit-background-clip:text;background-clip:text;color:transparent}
.skeleton-block{border-radius:.75rem;background:linear-gradient(90deg,#f1f5f9,#e2e8f0,#f1f5f9);background-size:200% 100%;animation:sk 1.2s ease-in-out infinite}
@keyframes sk{0%{background-position:100% 0}100%{background-position:-100% 0}}
.hero-bg .mt-5{margin-top:1.25rem}
.hero-bg .mt-5>*+*{margin-top:.75rem}
.hero-bg .mt-8{margin-top:2rem}
.hero-bg .max-w-3xl{max-width:48rem}
.home-below-hero,footer, .home-marquee-wrap{content-visibility:auto;contain-intrinsic-size:auto 720px}
`.replace(/\s+/g, " ").trim();
