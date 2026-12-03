import { createFileRoute, Outlet, useLoaderData, useRouterState, redirect } from "@tanstack/react-router";
import { ArrowRight, ArrowUpLeft, ExternalLink, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { CaseHighlightBadge, caseMetricsOf } from "@/components/site/CaseStudy";
import { SiteImage } from "@/components/site/SiteImage";
import { LocaleLink } from "@/components/site/LocaleLink";
import { PageIntro } from "@/components/site/SectionIntro";
import { ContentError } from "@/components/site/ContentState";
import { Reveal } from "@/components/site/Reveal";
import { InternalLinksBlock } from "@/components/seo/InternalLinksBlock";
import { usePortfolio } from "@/hooks/use-cms";
import { flattenTitle, portfolioItemSlug, splitDisplayTitle } from "@/lib/cms/admin-utils";
import { portfolioPageInternalLinks } from "@/lib/seo/internal-links";
import { SITE_NAME } from "@/lib/site-config";
import { loadPortfolioRouteSeoFn } from "@/lib/seo/cms-seo.functions";
import { buildPortfolioListingHead } from "@/lib/seo/static-page-head";
import type { PortfolioItem, WithId } from "@/types/cms";
import { localizePortfolio } from "@/lib/i18n/localize-cms";
import { stripLocalePrefix } from "@/lib/i18n/locale-path";
import { useLocale } from "@/providers/LocaleProvider";

export const Route = createFileRoute("/portfolio")({
  beforeLoad: () => {
    throw redirect({ href: "/ar/portfolio", statusCode: 301 });
  },
});

function PortfolioCard({
  item,
  featured = false,
}: {
  item: WithId<PortfolioItem>;
  index: number;
  featured?: boolean;
}) {
  const { m, t, locale } = useLocale();
  const slug = portfolioItemSlug(item);
  const { name, specialty } = splitDisplayTitle(item.title);
  const topMetric = caseMetricsOf(item)[0];

  const projectUrl = item.url?.trim();

  return (
    <div
      className={
        featured
          ? "group grid overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-1 transition-all duration-300 lg:grid-cols-2"
          : "group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-1.5 transition-all duration-300"
      }
    >
      <LocaleLink
        to="/portfolio/$slug"
        params={{ slug }}
        className={featured ? "contents" : "flex flex-1 flex-col min-h-0"}
      >
      {item.imageUrl ? (
        <div className={`relative overflow-hidden ${featured ? (locale === "en" ? "lg:order-1" : "lg:order-2") + " lg:row-span-2" : ""}`}>
          <SiteImage
            src={item.imageUrl}
            alt={t(m.portfolioPage.imageAlt, {
              title: flattenTitle(item.title),
              category: item.category,
              name: SITE_NAME,
            })}
            overlay
            loading={featured ? "eager" : "lazy"}
            fetchPriority={featured ? "high" : "auto"}
            width={featured ? 1200 : 800}
            height={featured ? 800 : 600}
            sizes={featured ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 768px) 100vw, 33vw"}
            wrapperClassName={featured ? "aspect-[16/10] w-full lg:h-full lg:min-h-full" : "aspect-[4/3] w-full"}
            className="transition-transform duration-500 group-hover:scale-105 object-cover object-top"
          />
          {item.category ? (
            <span className="absolute top-3 start-3 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-sm backdrop-blur">
              {item.category}
            </span>
          ) : null}
          {topMetric ? (
            <span className="absolute bottom-3 start-3 end-3 flex">
              <CaseHighlightBadge metric={topMetric} />
            </span>
          ) : null}
        </div>
      ) : (
        <div className="relative grid aspect-[4/3] w-full place-items-center bg-accent text-sm text-muted-foreground">
            {m.portfolioPage.noImage}
        </div>
      )}

      <div className={`relative flex flex-1 flex-col items-center text-center justify-center ${featured ? "p-6 md:p-8 lg:p-10 gap-3" : "p-5 gap-2.5"} ${featured && locale === "en" ? "lg:order-2" : ""}`}>
        <span aria-hidden className="pointer-events-none absolute top-0 h-44 w-44 rounded-full bg-primary/10 blur-3xl" />
        <h2 className={`relative font-bold leading-snug tracking-tight bg-gradient-to-l from-primary via-primary/85 to-primary/60 bg-clip-text text-transparent ${featured ? "text-2xl md:text-3xl" : "text-lg md:text-xl"}`}>
          {name}
        </h2>
        {specialty ? (
          <span className="relative inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/[0.06] px-3.5 py-1.5 text-sm font-semibold text-primary">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary" />
            {specialty}
          </span>
        ) : null}
      </div>
      </LocaleLink>
      <div
        className={`flex flex-col items-center gap-2.5 ${
          featured
            ? `w-full px-6 pb-6 md:px-8 md:pb-8 lg:px-10 lg:pb-10 lg:order-3 ${
                locale === "en" ? "lg:col-start-2" : "lg:col-start-1"
              } lg:row-start-2`
            : "px-5 pb-5 pt-3"
        }`}
      >
        <LocaleLink
          to="/portfolio/$slug"
          params={{ slug }}
          className="inline-flex w-full max-w-[280px] items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/25 transition-all duration-300 hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30"
        >
          {m.portfolioPage.details}
          <ArrowUpLeft className="h-4 w-4 transition-transform duration-300 hover:-translate-x-0.5 hover:-translate-y-0.5" aria-hidden />
        </LocaleLink>
        {projectUrl ? (
          <a
            href={projectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full max-w-[280px] items-center justify-center gap-2 rounded-full border border-border/80 bg-background/60 px-5 py-2.5 text-sm font-semibold text-foreground/80 shadow-sm transition-all duration-300 hover:border-primary/40 hover:bg-primary/5 hover:text-primary hover:shadow-md"
          >
            {m.portfolioPage.visitSite}
            <ExternalLink className="h-4 w-4" aria-hidden />
          </a>
        ) : null}
      </div>
    </div>
  );
}

export function Portfolio() {
  const pathname = useRouterState({ select: (st) => st.location.pathname });
  const basePath = stripLocalePrefix(pathname);
  const isDetail = basePath.startsWith("/portfolio/") && basePath !== "/portfolio";
  const { portfolio: loaderItems = [] } = (useLoaderData({ strict: false }) ?? {}) as {
    portfolio?: Awaited<ReturnType<typeof loadPortfolioRouteSeoFn>>["portfolio"];
  };
  const { data: queryItems = [], isLoading, isError, isSuccess, isPlaceholderData, refetch } =
    usePortfolio();
  const { m, locale } = useLocale();
  const rawItems =
    isSuccess && !isPlaceholderData
      ? queryItems
      : loaderItems.length > 0
        ? loaderItems
        : queryItems;
  const items = useMemo(
    () => rawItems.map((item) => localizePortfolio(item, locale)),
    [rawItems, locale],
  );
  const allKey = "__all__";
  const [cat, setCat] = useState(allKey);

  const categories = useMemo(() => {
    const cats = [...new Set(items.map((p) => p.category).filter(Boolean))];
    return [allKey, ...cats];
  }, [items]);

  const filtered = useMemo(
    () => (cat === allKey ? items : items.filter((p) => p.category === cat)),
    [items, cat, allKey],
  );

  const featured = cat === allKey && filtered.length > 1 ? filtered[0] : null;
  const gridItems = featured ? filtered.slice(1) : filtered;

  if (isDetail) return <Outlet />;

  return (
    <>
      <PageIntro
        eyebrow={m.portfolioPage.eyebrow}
        title={
          <>
            {m.portfolioPage.titleBefore}
            <span className="text-gradient">{m.portfolioPage.titleGradient}</span>
          </>
        }
        desc={m.portfolioPage.desc}
      />

      <section className="section tone-tinted">
        <div className="container-page">
          {categories.length > 1 && (
            <div className="mb-10 flex flex-wrap items-center justify-center gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all ${
                    cat === c
                      ? "border-primary bg-primary text-primary-foreground shadow-[var(--shadow-soft)]"
                      : "border-border/80 bg-surface text-foreground shadow-sm hover:border-primary/40 hover:text-primary"
                  }`}
                >
                  {c === allKey ? m.common.all : c}
                </button>
              ))}
            </div>
          )}

          {isLoading && items.length === 0 && (
            <div className="py-12 text-center text-sm text-muted-foreground">{m.portfolioPage.loading}</div>
          )}
          {isError && items.length === 0 && (
            <ContentError message={m.portfolioPage.fail} onRetry={() => void refetch()} />
          )}
          {!isLoading && !isError && items.length === 0 && (
            <p className="surface-card rounded-2xl py-16 text-center text-muted-foreground">
              {m.portfolioPage.empty}
            </p>
          )}
          {items.length > 0 && filtered.length === 0 && (
            <p className="surface-card rounded-2xl py-16 text-center text-muted-foreground">
              {m.portfolioPage.emptyCat}
            </p>
          )}

          {featured ? (
            <Reveal className="mb-6">
              <PortfolioCard item={featured} index={0} featured />
            </Reveal>
          ) : null}

          {gridItems.length > 0 && (
            <div className="grid-balanced-3 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {gridItems.map((p, idx) => (
                <Reveal key={p.id} delay={idx * 60} className="h-full">
                  <PortfolioCard item={p} index={featured ? idx + 1 : idx} />
                </Reveal>
              ))}
            </div>
          )}

          {!isLoading && items.length > 0 ? (
            <div className="mt-12 rounded-2xl border border-border bg-surface p-8 text-center">
              <span className="page-intro-eyebrow mx-auto">
                <Sparkles className="h-3 w-3" /> {m.portfolioPage.nextEyebrow}
              </span>
              <h2 className="page-intro-title page-intro-title--section mt-3">{m.portfolioPage.nextTitle}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                {m.portfolioPage.nextDesc}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <LocaleLink to="/contact" className="btn-primary">
                  {m.common.startProject} <ArrowRight className="h-4 w-4 rtl-flip" />
                </LocaleLink>
                <LocaleLink to="/services" className="btn-ghost">
                  {m.common.browseServices}
                </LocaleLink>
              </div>
            </div>
          ) : null}

          {items.length > 0 ? (
            <InternalLinksBlock
              className="mt-10"
              title={m.common.usefulLinks}
              links={portfolioPageInternalLinks()}
            />
          ) : null}
        </div>
      </section>
    </>
  );
}
