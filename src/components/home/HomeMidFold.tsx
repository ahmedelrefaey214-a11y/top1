import { LocaleLink } from "@/components/site/LocaleLink";
import { ArrowRight, ArrowUpRight, ShieldCheck, Zap, TrendingUp, Target } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { SiteImage } from "@/components/site/SiteImage";
import { CaseMetricCard, caseMetricsOf } from "@/components/site/CaseStudy";
import { useHomeBundle } from "@/hooks/use-cms";
import { FALLBACK_SITE_STATS } from "@/lib/cms/fallback-data";
import { statIcon } from "@/lib/stat-icons";
import { flattenTitle, portfolioItemSlug, splitDisplayTitle } from "@/lib/cms/admin-utils";
import { serviceIcon } from "@/lib/cms/icons";
import { preferredServiceSlug } from "@/lib/seo/service-slug-aliases";
import { publicServicePath } from "@/lib/seo/service-money-pages";
import { SITE_NAME } from "@/lib/site-config";
import { SectionIntro } from "@/components/site/SectionIntro";
import { useLocale } from "@/providers/LocaleProvider";

/** Mid-fold home sections — lazy-loaded to shrink the initial home JS parse. */
export function HomeMidFold() {
  return (
    <>
      <Services />
      <WhyUs />
      <Portfolio />
      <CaseStudies />
      <Stats />
    </>
  );
}

function Services() {
  const { data: home } = useHomeBundle();
  const { m } = useLocale();
  const services = home?.services ?? [];
  if (services.length === 0) return null;

  return (
    <section id="services" className="section tone-tinted">
      <div className="container-page">
        <Reveal>
          <SectionIntro
            eyebrow={m.home.servicesEyebrow}
            title={m.home.servicesTitle}
            desc={m.home.servicesDesc}
          />
        </Reveal>
        <div
          className={`section-body grid gap-5 sm:grid-cols-2 ${
            services.length % 4 === 0 ? "lg:grid-cols-4" : "grid-balanced-3 lg:grid-cols-3"
          }`}
        >
          {services.map((s, i) => {
            const Icon = serviceIcon(s.icon);
            return (
              <Reveal key={s.id} delay={i * 70}>
                <LocaleLink
                  to={publicServicePath(preferredServiceSlug(s.slug || s.id))}
                  className="group flex flex-col rounded-2xl border border-border bg-surface shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-1 transition-all duration-300 overflow-hidden h-full"
                >
                  {s.imageUrl && (
                    <SiteImage
                      src={s.imageUrl}
                      alt={s.title}
                      width={640}
                      height={360}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      loading={i === 0 ? "eager" : "lazy"}
                      fetchPriority={i === 0 ? "low" : "auto"}
                      wrapperClassName="aspect-[16/9] w-full overflow-hidden"
                      className="transition-transform duration-500 group-hover:scale-105 object-cover object-top"
                    />
                  )}
                  <div className="flex flex-col flex-1 p-5 gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-bold text-base group-hover:text-primary transition-colors">{s.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                      {s.shortDescription}
                    </p>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary mt-auto pt-2 border-t border-border/50">
                      {m.common.details}{" "}
                      <ArrowRight className="h-3.5 w-3.5 rtl-flip group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </LocaleLink>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function WhyUs() {
  const { m, t } = useLocale();
  const points = [
    {
      icon: Target,
      t: m.home.why1t,
      d: m.home.why1d,
    },
    {
      icon: ShieldCheck,
      t: m.home.why2t,
      d: m.home.why2d,
    },
    {
      icon: Zap,
      t: m.home.why3t,
      d: m.home.why3d,
    },
    {
      icon: TrendingUp,
      t: m.home.why4t,
      d: m.home.why4d,
    },
  ];

  return (
    <section className="section">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14 items-center">

          {/* Panel */}
          <Reveal>
            <div className="why-panel relative rounded-2xl overflow-hidden">
              <span className="relative page-intro-eyebrow !bg-white/10 !text-white !border-white/20">
                {t(m.home.whyEyebrow, { name: SITE_NAME })}
              </span>
              <h2 className="relative mt-4 text-2xl md:text-3xl font-bold text-white leading-snug">
                {m.home.whyTitle}
              </h2>
              <p className="relative mt-3 text-sm text-white/75 leading-relaxed max-w-md">
                {m.home.whyDesc}
              </p>
              <LocaleLink
                to="/about"
                className="relative mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white/90 hover:text-white transition-colors"
              >
                {m.home.whyCta} <ArrowRight className="h-4 w-4 rtl-flip" />
              </LocaleLink>
            </div>
          </Reveal>

          {/* Points grid */}
          <div className="grid gap-4 sm:grid-cols-2">
            {points.map((p, i) => (
              <Reveal key={p.t} delay={i * 80}>
                <div className="rounded-2xl border border-border bg-surface p-5 h-full hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-1 transition-all duration-300">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary mb-3">
                    <p.icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-bold text-[0.9375rem]">{p.t}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{p.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Portfolio() {
  const { data: home } = useHomeBundle();
  const { m } = useLocale();
  const projects = home?.portfolio ?? [];
  const preview = projects.slice(0, 3);
  if (preview.length === 0) return null;

  return (
    <section className="section">
      <div className="container-page">
        <SectionIntro
          eyebrow={m.home.workEyebrow}
          title={m.home.workTitle}
          desc={m.home.workDesc}
          action={
            <LocaleLink to="/portfolio" className="btn-ghost">
              {m.common.allProjects} <ArrowRight className="h-4 w-4 rtl-flip" />
            </LocaleLink>
          }
        />
        <div className="section-body portfolio-home-grid grid-balanced-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {preview.map((p, i) => {
            const { name, specialty } = splitDisplayTitle(p.title);
            return (
            <Reveal key={p.id} delay={i * 100} className="h-full min-w-0 w-full">
              <LocaleLink
                to="/portfolio/$slug"
                params={{ slug: portfolioItemSlug(p) }}
                className="group bento-card portfolio-home-card block h-full w-full min-w-0 max-w-full overflow-hidden"
              >
                {p.imageUrl ? (
                  <SiteImage
                    src={p.imageUrl}
                    alt={flattenTitle(p.title)}
                    overlay
                    width={640}
                    height={480}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    wrapperClassName="portfolio-home-media aspect-[4/3] w-full max-w-full"
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="portfolio-home-media aspect-[4/3] w-full max-w-full bg-accent" />
                )}
                <div className="portfolio-home-card-body p-5 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-[0.9375rem] group-hover:text-primary transition-colors">
                        {name}
                      </h3>
                      {specialty ? (
                        <p className="mt-0.5 text-sm font-medium text-foreground/80 line-clamp-1">
                          {specialty}
                        </p>
                      ) : null}
                      <p className="text-sm text-muted-foreground mt-0.5 truncate">{p.category}</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 rtl-flip text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                  </div>
                  {p.resultsSummary?.trim() ? (
                    <p className="text-xs leading-relaxed text-foreground/85 line-clamp-2">
                      <span className="font-semibold text-primary">{m.portfolioPage.resultLabel}: </span>
                      {p.resultsSummary.trim()}
                    </p>
                  ) : null}
                </div>
              </LocaleLink>
            </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function CaseStudies() {
  const { data: home } = useHomeBundle();
  const { m, t } = useLocale();
  const cases = (home?.portfolio ?? [])
    .map((project) => ({ project, metrics: caseMetricsOf(project) }))
    .filter(({ metrics }) => metrics.length > 0)
    .slice(0, 3);
  if (cases.length === 0) return null;

  return (
    <section className="section tone-tinted">
      <div className="container-page">
        <SectionIntro eyebrow={m.home.caseEyebrow} title={m.home.caseTitle} desc={m.home.caseDesc} />
        <div className="section-body grid-balanced-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cases.map(({ project, metrics }, i) => {
            const { name } = splitDisplayTitle(project.title);
            return (
              <Reveal key={project.id} delay={i * 100} className="h-full">
                <LocaleLink
                  to="/portfolio/$slug"
                  params={{ slug: portfolioItemSlug(project) }}
                  className="group case-card"
                >
                  <div className="case-card-head">
                    {project.category && <span className="case-card-category">{project.category}</span>}
                    {project.caseDuration && (
                      <span className="case-card-period">
                        {t(m.portfolioDetail.resultsPeriod, { period: project.caseDuration })}
                      </span>
                    )}
                  </div>
                  <h3 className="case-card-title">{name}</h3>
                  <div className="case-card-metrics">
                    {metrics.slice(0, 3).map((metric, mi) => (
                      <CaseMetricCard key={`${metric.label}-${mi}`} metric={metric} compact />
                    ))}
                  </div>
                  <span className="case-card-link">
                    {m.home.caseRead}
                    <ArrowRight className="h-4 w-4 rtl-flip" />
                  </span>
                </LocaleLink>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const { data: home } = useHomeBundle();
  const { locale } = useLocale();
  const cmsItems = home?.stats ?? [];
  // One lonely tile in a multi-column grid looks "stuck"/broken — pad from fallback.
  const items =
    cmsItems.length >= 2
      ? cmsItems
      : FALLBACK_SITE_STATS.map((s) => ({
          ...s,
          label: locale === "en" && s.labelEn ? s.labelEn : s.label,
        }));
  if (items.length === 0) return null;

  return (
    <section className="section tone-deep">
      <div className="container-page">
        <div className="stats-band">
          <div className="stats-band-grid" data-count={Math.min(items.length, 4)}>
            {items.map((s) => {
              const Icon = statIcon(s.icon);
              return (
                <div key={s.id} className="stats-band-item">
                  <span className="stats-band-icon">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="stats-band-value">{s.value}</div>
                  <div className="stats-band-label">{s.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

