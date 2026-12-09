import { createFileRoute, useLoaderData, redirect } from "@tanstack/react-router";
import { LocaleLink } from "@/components/site/LocaleLink";
import { ArrowRight } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { SiteImage } from "@/components/site/SiteImage";
import { useHomeBundle } from "@/hooks/use-cms";
import { SITE_NAME } from "@/lib/site-config";
import { resolveHomeHeroImageUrl, siteImages } from "@/lib/site-images";
import type { HomeHeroSettings } from "@/lib/seo/cms-seo.functions";
import { MarketsServeStrip } from "@/components/site/MarketsContact";
import { useLocale } from "@/providers/LocaleProvider";

const HomeBelowFold = lazy(() =>
  import("@/components/home/HomeBelowFold").then((m) => ({ default: m.HomeBelowFold })),
);
const HomeMidFold = lazy(() =>
  import("@/components/home/HomeMidFold").then((m) => ({ default: m.HomeMidFold })),
);

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ href: "/ar", statusCode: 301 });
  },
});

const MARQUEE_ITEMS_FALLBACK = [
  "تصميم مواقع",
  "SEO السعودية",
  "SEO الإمارات",
  "إعلانات Google",
  "تسويق سوشيال",
  "UI/UX",
  "تحليلات",
  "Core Web Vitals",
  "تحويل الزوار",
];

const homeSectionFallback = (
  <div className="section container-page" aria-busy="true">
    <div className="skeleton-block h-8 w-48 mx-auto" />
    <div className="mt-8 grid gap-5 md:grid-cols-3">
      <div className="skeleton-block h-40 w-full" />
      <div className="skeleton-block h-40 w-full" />
      <div className="skeleton-block h-40 w-full" />
    </div>
  </div>
);

export function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Suspense fallback={homeSectionFallback}>
        <HomeMidFold />
      </Suspense>
      <Suspense fallback={homeSectionFallback}>
        <HomeBelowFold />
      </Suspense>
    </>
  );
}

function Hero() {
  const { hero } = (useLoaderData({ strict: false }) ?? {
    hero: {},
  }) as {
    hero: Partial<HomeHeroSettings>;
  };
  const { data: home } = useHomeBundle();
  const { m, t, locale } = useLocale();
  const settings = home?.settings;
  const isEn = locale === "en";
  const enSrc = isEn ? settings?.heroImageUrlEn?.trim() || hero.heroImageUrlEn?.trim() : "";
  const cmsSrc = resolveHomeHeroImageUrl(
    enSrc || settings?.heroImageUrl?.trim() || hero.heroImageUrl || "",
  );
  const usableCmsSrc = cmsSrc && !cmsSrc.startsWith("data:") ? cmsSrc : "";
  const [cmsFailed, setCmsFailed] = useState(false);
  const heroSrc = !cmsFailed && usableCmsSrc ? usableCmsSrc : siteImages.hero.main;
  const heroAlt =
    (isEn
      ? settings?.heroImageAltEn?.trim() || hero.heroImageAltEn
      : settings?.heroImageAlt?.trim() || hero.heroImageAlt) ||
    siteImages.hero.mainAlt ||
    t(m.common.heroImageAlt, { name: SITE_NAME });

  return (
    <section className="hero-studio hero-bg" aria-labelledby="hero-heading">
      <div className="container-page hero-studio-grid">

        {/* ── Copy ── */}
        <div className="hero-studio-copy">
          <p className="hero-studio-brand animate-hero animate-hero-delay-1">{SITE_NAME}</p>
          <MarketsServeStrip className="hero-markets-serve animate-hero animate-hero-delay-1" />

          <h1 id="hero-heading" className="hero-studio-title animate-hero animate-hero-delay-2">
            {m.home.heroTitle}
            <span className="hero-studio-title-line">
              {m.home.heroTitleLine}
            </span>
          </h1>

          <p className="hero-studio-desc animate-hero animate-hero-delay-3">
            {m.home.heroDesc}
          </p>

          {/* trust badges */}
          <div className="flex flex-wrap gap-2 mt-4 animate-hero animate-hero-delay-3">
            {[m.home.trustReply, m.home.trustConsult, m.home.trustNoCommit].map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center gap-1.5 text-xs font-semibold border border-border bg-surface rounded-full px-3 py-1 text-muted-foreground"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" aria-hidden />
                {badge}
              </span>
            ))}
          </div>

          <div className="hero-studio-actions animate-hero animate-hero-delay-4">
            <LocaleLink to="/contact" className="btn-primary">
              {m.common.startProject}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </LocaleLink>
            <LocaleLink to="/portfolio" className="btn-ghost">
              {m.common.viewWork}
            </LocaleLink>
          </div>
        </div>

        {/* ── Visual ── */}
        <div className="hero-studio-visual animate-hero animate-hero-delay-3">
          <SiteImage
            key={heroSrc}
            src={heroSrc.includes("hero-top1-v3") ? "/hero-top1-v3-800.webp" : heroSrc}
            alt={heroAlt}
            loading="eager"
            fetchPriority="high"
            width={1024}
            height={576}
            sizes="(max-width: 1024px) 100vw, 560px"
            {...(heroSrc.includes("hero-top1-v3")
              ? {
                  srcSet:
                    "/hero-top1-v3-640.webp 640w, /hero-top1-v3-800.webp 800w, /hero-top1-v3.webp 1024w",
                }
              : {})}
            wrapperClassName="hero-studio-photo"
            className="hero-studio-photo-img"
            onError={() => {
              if (usableCmsSrc && heroSrc === usableCmsSrc) setCmsFailed(true);
            }}
          />
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const { m } = useLocale();
  const source = m.home.marquee.length ? m.home.marquee : MARQUEE_ITEMS_FALLBACK;
  const items = [...source, ...source];
  return (
    <div className="home-marquee-wrap" aria-hidden>
      <div className="marquee-track">
        {items.map((t, i) => (
          <span key={`${t}-${i}`} className="home-marquee-item">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

