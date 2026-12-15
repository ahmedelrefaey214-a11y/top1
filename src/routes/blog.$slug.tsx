import { createFileRoute, notFound, redirect, useLoaderData, useParams } from "@tanstack/react-router";
import { Twitter, Linkedin, Facebook, Link2, Clock, Calendar, ArrowUpLeft } from "lucide-react";
import { useBlogPost, useBlogPosts } from "@/hooks/use-cms";
import { blogPostSlug } from "@/lib/cms/admin-utils";
import { formatRelativeTime } from "@/lib/date-utils";
import { SiteImage } from "@/components/site/SiteImage";
import { LocaleLink } from "@/components/site/LocaleLink";
import { BreadcrumbNav } from "@/components/seo/BreadcrumbNav";
import { InternalLinksBlock } from "@/components/seo/InternalLinksBlock";
import { loadBlogPostForSeoFn } from "@/lib/seo/cms-seo.functions";
import {
  extractTocFromHtml,
  getRelatedPosts,
  injectHeadingIds,
  resolveReadTime,
} from "@/lib/seo/blog-utils";
import {
  contextualServiceLinksForBlogPost,
  injectContextualServiceLinks,
} from "@/lib/seo/internal-links";
import { isolateBidiInHtml } from "@/lib/bidi";
import { withLocalePrefix } from "@/lib/i18n/locale-path";
import {
  isCityServiceBlogSlug,
  stripCityFromBlogCopy,
  stripCityFromBlogHtml,
} from "@/lib/seo/city-blog-support";
import { buildBlogPostHead, notFoundHead } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site-config";
import { localizeBlogPost } from "@/lib/i18n/localize-cms";
import { useLocale } from "@/providers/LocaleProvider";

const NOINDEX_HEADERS = { "X-Robots-Tag": "noindex, nofollow" };

export const Route = createFileRoute("/blog/$slug")({
  beforeLoad: ({ params }) => {
    throw redirect({ href: `/ar/blog/${params.slug}`, statusCode: 301 });
  },
});

export function Post() {
  const { slug } = useParams({ strict: false }) as { slug: string };
  const { post: loaderPost, related: loaderRelated = [] } = (useLoaderData({ strict: false }) ?? {}) as {
    post?: import("@/types/cms").BlogPost;
    related?: import("@/types/cms").WithId<import("@/types/cms").BlogPost>[];
  };
  const { data: hookPost, isLoading } = useBlogPost(slug);
  const { m, t, locale } = useLocale();
  const raw = hookPost ?? loaderPost;
  const post = raw ? localizeBlogPost(raw, locale) : raw;
  const { data: allPosts = [] } = useBlogPosts();

  if (isLoading && !post) {
    return (
      <div className="container-page py-24 text-center text-muted-foreground text-sm">
        {m.blogDetail.loading}
      </div>
    );
  }

  if (!post) return null;

  const readTime = resolveReadTime(post);
  const bodyHtml = isCityServiceBlogSlug(slug)
    ? stripCityFromBlogHtml(post.content, slug)
    : post.content;
  const withServiceLinks = injectContextualServiceLinks(
    bodyHtml,
    post,
    withLocalePrefix(locale, "/").replace(/\/$/, "") || "",
  );
  const contentWithIds = isolateBidiInHtml(injectHeadingIds(withServiceLinks));
  const toc = extractTocFromHtml(contentWithIds);
  const showToc = toc.length >= 3;
  const related =
    allPosts.length > 0 ? getRelatedPosts(post, allPosts, 3) : loaderRelated.slice(0, 3);
  const serviceLinks = contextualServiceLinksForBlogPost(post);
  const displayTitle = isCityServiceBlogSlug(slug)
    ? stripCityFromBlogCopy(post.title, slug) || post.title
    : post.title;
  const displayExcerpt =
    post.excerpt && isCityServiceBlogSlug(slug)
      ? stripCityFromBlogCopy(post.excerpt, slug) || post.excerpt
      : post.excerpt;
  const dateLabel = post.publishedAt ? formatRelativeTime(post.publishedAt, locale) : "";
  const modifiedLabel = post.updatedAt ? formatRelativeTime(post.updatedAt, locale) : "";
  const breadcrumbs = [
    { name: m.nav.home, path: "/" },
    { name: m.nav.blog, path: "/blog" },
    { name: displayTitle, path: `/blog/${slug}` },
  ];

  const authorInitials = post.author
    .split(" ")
    .map((x) => x[0])
    .join("")
    .slice(0, 2);

  return (
    <article itemScope itemType="https://schema.org/Article">

      {/* ─── Header ─── */}
      <header className="hero-bg">
        <div className="container-page mobile-center pt-14 pb-10 max-w-3xl">
          <BreadcrumbNav items={breadcrumbs} className="mb-8" />

          {/* Category badge */}
          <span className="inline-block text-xs font-bold text-primary bg-primary/10 rounded-full px-3 py-1 mb-5">
            {post.category}
          </span>

          <h1
            className="text-3xl md:text-5xl font-bold tracking-tight leading-[1.2]"
            itemProp="headline"
          >
            {displayTitle}
          </h1>

          {displayExcerpt && (
            <p className="mt-5 text-lg text-muted-foreground leading-relaxed" itemProp="description">
              {displayExcerpt}
            </p>
          )}

          {/* Meta row */}
          <div className="mt-7 pt-5 border-t border-border/60 flex flex-wrap items-center gap-4">
            {/* Author avatar + name */}
            <div className="flex items-center gap-2.5">
              <span
                className="h-9 w-9 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 grid place-items-center text-xs font-bold text-primary shrink-0"
                aria-hidden
              >
                {authorInitials}
              </span>
              {post.authorSlug ? (
                <LocaleLink
                  to="/authors/$slug"
                  params={{ slug: post.authorSlug }}
                  rel="author"
                  className="text-sm font-semibold text-foreground hover:text-primary transition-colors"
                >
                  <span itemProp="author">{post.author}</span>
                </LocaleLink>
              ) : (
                <span itemProp="author" className="text-sm font-semibold text-foreground">
                  {post.author}
                </span>
              )}
            </div>

            <span className="text-border/60 hidden sm:inline" aria-hidden>|</span>

            {/* Date */}
            {dateLabel && (
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden />
                <time dateTime={post.publishedAt} itemProp="datePublished">
                  {dateLabel}
                </time>
              </div>
            )}

            {/* Read time */}
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span>
                {t(m.blogDetail.minRead, { n: readTime })}
                <meta itemProp="timeRequired" content={`PT${readTime}M`} />
              </span>
            </div>

            {/* Updated */}
            {modifiedLabel && post.updatedAt !== post.publishedAt && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/60 rounded-full px-2.5 py-1">
                <time dateTime={post.updatedAt} itemProp="dateModified">
                  {t(m.blogDetail.updated, { date: modifiedLabel })}
                </time>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ─── Featured image ─── */}
      {post.featuredImage && (
        <div className="container-page pt-2 pb-10 max-w-4xl">
          <SiteImage
            src={post.featuredImage}
            alt={post.featuredImageAlt ?? t(m.blogDetail.imageAlt, { title: post.title, name: SITE_NAME })}
            width={1280}
            height={640}
            fetchPriority="high"
            loading="eager"
            wrapperClassName="aspect-[16/9] w-full rounded-2xl border border-border shadow-[var(--shadow-card)]"
            className="object-cover object-top"
          />
        </div>
      )}

      {/* ─── Article body ─── */}
      <div className="container-page pb-24 max-w-3xl">

        {/* TOC */}
        {showToc && (
          <nav
            className="rounded-2xl border border-border bg-surface/80 p-5 mb-10 shadow-sm"
            aria-label={m.blogDetail.toc}
          >
            <h2 className="text-sm font-bold text-foreground mb-3">{m.blogDetail.toc}</h2>
            <ol className="space-y-2">
              {toc.map((entry, i) => (
                <li key={entry.id} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="text-primary font-bold shrink-0 w-5">{i + 1}.</span>
                  <a href={`#${entry.id}`} className="hover:text-primary transition-colors leading-snug">
                    {entry.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Content */}
        <div
          className="prose-section space-y-4 text-[17px] leading-[1.85] text-foreground/85 [&_h2]:mt-10 [&_h2]:scroll-mt-28 [&_h2]:text-2xl [&_h2]:md:text-3xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h3]:mt-8 [&_h3]:scroll-mt-28 [&_h3]:text-xl [&_h3]:font-bold [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_a]:decoration-primary/40 hover:[&_a]:decoration-primary [&_ul]:list-disc [&_ul]:pe-6 [&_ul]:space-y-2 [&_figure.blog-inline-image]:my-8 [&_figure.blog-inline-image]:overflow-hidden [&_figure.blog-inline-image]:rounded-2xl [&_figure.blog-inline-image]:border [&_figure.blog-inline-image]:border-border [&_figure.blog-inline-image_img]:block [&_figure.blog-inline-image_img]:w-full [&_figure.blog-inline-image_img]:h-auto [&_figure.blog-inline-image_figcaption]:px-4 [&_figure.blog-inline-image_figcaption]:py-3 [&_figure.blog-inline-image_figcaption]:text-sm [&_figure.blog-inline-image_figcaption]:text-muted-foreground [&_figure.blog-inline-image_figcaption]:bg-muted/40"
          itemProp="articleBody"
          dangerouslySetInnerHTML={{ __html: contentWithIds }}
        />

        <InternalLinksBlock
          title={m.blogDetail.relatedServices}
          links={serviceLinks}
          className="mt-10 pt-6 border-t border-border"
        />

        {/* ─── Author + Share ─── */}
        <div className="mt-10 pt-6 border-t border-border rounded-2xl bg-surface/60 p-5 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <span
              className="h-12 w-12 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 grid place-items-center font-bold text-primary text-sm shrink-0"
              aria-hidden
            >
              {authorInitials}
            </span>
            <div>
              <div className="text-sm font-semibold" itemProp="author">
                {post.author}
              </div>
              <div className="text-xs text-muted-foreground">{t(m.blogDetail.team, { name: SITE_NAME })}</div>
            </div>
          </div>
          <div className="flex items-center gap-2" aria-label={m.blogDetail.share}>
            {[Twitter, Linkedin, Facebook, Link2].map((Icon, i) => (
              <button
                key={i}
                type="button"
                aria-label={m.blogDetail.shareOne}
                className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-surface text-muted-foreground hover:text-primary hover:border-primary/40 hover:bg-primary/5 transition-colors"
              >
                <Icon className="h-4 w-4" aria-hidden />
              </button>
            ))}
          </div>
        </div>

        {/* ─── Related posts ─── */}
        {related.length > 0 && (
          <section className="mt-16" aria-labelledby="related-posts-title">
            <h2 id="related-posts-title" className="text-xl font-bold mb-5">
              {m.blogDetail.related}
            </h2>
            <div className="grid gap-5 md:grid-cols-2">
              {related.map((r) => (
                <LocaleLink
                  key={r.id}
                  to="/blog/$slug"
                  params={{ slug: blogPostSlug(r) }}
                  className="group overflow-hidden rounded-2xl border border-border bg-surface hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  {r.featuredImage && (
                    <SiteImage
                      src={r.featuredImage}
                      alt={r.featuredImageAlt ?? r.title}
                      width={640}
                      height={360}
                      wrapperClassName="aspect-[16/9] w-full overflow-hidden"
                      className="transition-transform duration-500 group-hover:scale-105 object-cover object-top"
                    />
                  )}
                  <div className="p-4 flex flex-col gap-2 flex-1">
                    <span className="text-xs bg-primary/10 text-primary font-semibold rounded-full px-2.5 py-0.5 self-start">
                      {r.category}
                    </span>
                    <h3 className="font-semibold leading-snug group-hover:text-primary line-clamp-2">
                      {r.title}
                    </h3>
                    <div className="mt-auto flex items-center justify-between pt-2 border-t border-border/50">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                        {m.blogPage.read} <ArrowUpLeft className="h-3 w-3 rtl-flip" />
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {t(m.blogDetail.minutes, { n: resolveReadTime(r) })}
                      </span>
                    </div>
                  </div>
                </LocaleLink>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
