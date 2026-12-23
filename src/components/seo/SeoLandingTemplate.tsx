import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, MessageCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import type { LandingPageContent } from "@/lib/seo/landing-pages";
import { BreadcrumbNav } from "@/components/seo/BreadcrumbNav";
import { InternalLinksBlock } from "@/components/seo/InternalLinksBlock";
import { LocaleLink } from "@/components/site/LocaleLink";
import { BidiText } from "@/components/site/BidiText";
import { publicServicePath } from "@/lib/seo/service-money-pages";
import { LOCATION_LINKS, SEO_LOCATION_LINKS, SERVICE_LINKS } from "@/lib/seo/internal-links";
import { localizeLanding } from "@/lib/i18n/localize-landing";
import { withLocalePrefix } from "@/lib/i18n/locale-path";
import { whatsAppHref } from "@/lib/whatsapp";
import { useLocale } from "@/providers/LocaleProvider";

type SeoLandingTemplateProps = {
  page: LandingPageContent;
};

export function SeoLandingTemplate({ page: rawPage }: SeoLandingTemplateProps) {
  const { m, locale } = useLocale();
  const page = localizeLanding(rawPage, locale);
  const breadcrumbs = page.breadcrumbs.map((crumb) => ({
    ...crumb,
    path: withLocalePrefix(locale, crumb.path),
  }));
  const whatsappHref = page.heroWhatsappNumber
    ? whatsAppHref(
        page.heroWhatsappNumber,
        locale === "en"
          ? `Hello Top1Markting, I need help with: ${page.h1}`
          : `مرحباً Top1Markting، أحتاج مساعدة في: ${page.h1}`,
      )
    : null;

  return (
    <>
      {/* ─── Hero ─── */}
      <section className="hero-bg relative overflow-hidden">
        <div className="container-page mobile-center relative pt-8 pb-14">
          <BreadcrumbNav items={breadcrumbs} className="mb-8" />

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/10 rounded-full px-3 py-1 mb-5">
              <Sparkles className="h-3 w-3" aria-hidden />
              <BidiText text={page.tagline} />
            </span>

            <h1 className="text-3xl md:text-5xl font-bold tracking-tight leading-[1.2]">
              <BidiText text={page.h1} />
            </h1>

            <div className="mt-5 space-y-3">
              {page.intro.map((p) => (
                <p key={p.slice(0, 40)} className="text-lg text-muted-foreground leading-relaxed">
                  <BidiText text={p} />
                </p>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <LocaleLink to="/contact" className="btn-primary">
                {m.landing.consult}
                <ArrowLeft className="h-4 w-4 rtl-flip" aria-hidden />
              </LocaleLink>
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost inline-flex items-center gap-2"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  {locale === "en" ? "WhatsApp" : "واتساب"}
                </a>
              ) : null}
              {page.relatedServiceSlug ? (
                <LocaleLink
                  to={publicServicePath(page.relatedServiceSlug)}
                  className="btn-ghost"
                >
                  {m.landing.serviceDetails}
                </LocaleLink>
              ) : null}
            </div>

            {page.highlights && page.highlights.length > 0 ? (
              <ul className="mt-8 flex flex-wrap gap-2 justify-center md:justify-start">
                {page.highlights.map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-surface/80 px-3 py-1.5 text-xs font-medium text-foreground/80"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden />
                    <BidiText text={item} />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section className="section tone-tinted">
        <div className="container-page">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              <BidiText text={page.featuresTitle || m.landing.why} />
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              <BidiText text={page.featuresDesc || m.landing.whyDesc} />
            </p>
          </div>
          <ul className="grid sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
            {page.features.map((f) => (
              <li
                key={f}
                className="flex items-start gap-3 rounded-2xl border border-border bg-surface p-4 hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-0.5 transition-all duration-300"
              >
                <CheckCircle2 className="h-5 w-5 mt-0.5 text-primary shrink-0" aria-hidden />
                <BidiText className="text-sm leading-relaxed" text={f} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── Process ─── */}
      <section className="section">
        <div className="container-page">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              <BidiText text={page.processTitle || m.home.processEyebrow} />
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              <BidiText text={page.processDesc || m.home.processDesc} />
            </p>
          </div>

          <div
            className={`grid gap-5 relative ${
              page.process.length > 3
                ? "md:grid-cols-2 xl:grid-cols-5"
                : "md:grid-cols-3"
            }`}
          >
            {page.process.length <= 3 ? (
              <div
                aria-hidden
                className="hidden md:block absolute top-11 start-[18%] end-[18%] h-px bg-gradient-to-r from-transparent via-border to-transparent"
              />
            ) : null}

            {page.process.map((step, i) => (
              <div
                key={step.title}
                className="relative rounded-2xl border border-border bg-surface p-6 hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex justify-center md:justify-start mb-4">
                  <span className="h-11 w-11 rounded-full bg-primary text-primary-foreground grid place-items-center text-sm font-black shadow-md">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="font-bold text-base">
                  <BidiText text={step.title} />
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  <BidiText text={step.description} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Works teaser ─── */}
      {page.worksTitle && page.worksDesc ? (
        <section className="section tone-tinted">
          <div className="container-page">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight">{page.worksTitle}</h2>
              {page.worksDesc ? (
                <p className="mt-3 text-sm md:text-base text-muted-foreground leading-relaxed">
                  <BidiText text={page.worksDesc} />
                </p>
              ) : null}
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <LocaleLink to="/portfolio" className="btn-primary">
                  {m.common.viewWork}
                  <ArrowLeft className="h-4 w-4 rtl-flip" aria-hidden />
                </LocaleLink>
                <LocaleLink to="/contact" className="btn-ghost">
                  {m.landing.consult}
                </LocaleLink>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ─── FAQs ─── */}
      {page.faqs.length > 0 && (
        <section className={`section ${page.worksTitle && page.worksDesc ? "" : "tone-tinted"}`}>
          <div className="container-page max-w-2xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight">{m.home.faqEyebrow}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{m.home.faqTitle}</p>
            </div>
            <FaqList faqs={page.faqs} />
          </div>
        </section>
      )}

      {/* ─── Related links ─── */}
      <section className="section tone-tinted">
        <div className="container-page space-y-8">
          <InternalLinksBlock title={m.landing.relatedServices} links={SERVICE_LINKS} />
          <InternalLinksBlock
            title={m.landing.relatedCities}
            links={[
              ...LOCATION_LINKS.filter((l) => l.href !== page.path),
              ...SEO_LOCATION_LINKS.filter((l) => l.href !== page.path && l.href !== "/seo-services"),
            ]}
          />
          {page.relatedLinks && page.relatedLinks.length > 0 ? (
            <InternalLinksBlock title={m.common.usefulLinks} links={page.relatedLinks} />
          ) : null}
          {page.cityArticleLinks && page.cityArticleLinks.length > 0 ? (
            <InternalLinksBlock title={m.common.cityArticles} links={page.cityArticleLinks} />
          ) : null}
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="section pb-20">
        <div className="container-page">
          <div className="home-cta-block relative text-center">
            <span className="relative page-intro-eyebrow !border-white/25 !bg-white/15 !text-white mx-auto">
              <Sparkles className="h-3 w-3" /> {m.common.startNow}
            </span>
            <h2 className="relative mx-auto mt-4 max-w-2xl text-2xl font-bold leading-snug md:text-3xl">
              {m.common.ready}
            </h2>
            <p className="relative mx-auto mt-3 max-w-lg text-sm text-white/80">
              {m.home.ctaDesc}
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-3">
              <LocaleLink to="/contact" className="btn-primary">
                {m.common.contactUs} <ArrowRight className="h-4 w-4 rtl-flip" />
              </LocaleLink>
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost inline-flex items-center gap-2"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  {locale === "en" ? "WhatsApp" : "واتساب"}
                </a>
              ) : null}
              <LocaleLink to="/portfolio" className="btn-ghost">
                {m.common.viewWork}
              </LocaleLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function FaqList({ faqs }: { faqs: LandingPageContent["faqs"] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="flex flex-col gap-2">
      {faqs.map((faq, i) => {
        const isOpen = open === i;
        return (
          <div
            key={faq.question}
            className={`rounded-2xl border transition-colors duration-200 overflow-hidden ${
              isOpen
                ? "border-primary/30 bg-surface shadow-sm"
                : "border-border bg-surface hover:border-primary/20"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              className="w-full flex items-center justify-between gap-3 px-5 py-4 text-start"
              aria-expanded={isOpen}
            >
              <BidiText className="font-semibold text-sm leading-snug min-w-0" text={faq.question} />
              <span
                className={`h-6 w-6 rounded-full grid place-items-center shrink-0 transition-all ${
                  isOpen
                    ? "bg-primary text-primary-foreground rotate-180"
                    : "bg-muted text-muted-foreground"
                }`}
                aria-hidden
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </span>
            </button>
            {isOpen && (
              <p className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed">
                <BidiText text={faq.answer} />
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
