import { createFileRoute, notFound } from "@tanstack/react-router";
import { notFoundHead } from "@/lib/seo";
import { SeoLandingTemplate } from "@/components/seo/SeoLandingTemplate";

const NOINDEX_HEADERS = { "X-Robots-Tag": "noindex, nofollow" };

export const Route = createFileRoute("/ar/$")({
  loader: async ({ params }) => {
    const splat = ((params as { _splat?: string })._splat ?? (params as { "*": string })["*"] ?? "").replace(
      /^\/+|\/+$/g,
      "",
    );
    if (!splat) throw notFound({ headers: NOINDEX_HEADERS });
    const arabicPath = `/${splat}`;
    const { getLandingPageByPath } = await import("@/lib/seo/landing-pages");
    const page = getLandingPageByPath(arabicPath);
    if (!page) throw notFound({ headers: NOINDEX_HEADERS });
    const { loadCityArticlePostsFn } = await import("@/lib/seo/cms-seo.functions");
    const { withCityArticleLinks } = await import("@/lib/seo/city-article-links");
    return { page: withCityArticleLinks(page, await loadCityArticlePostsFn(), "ar") };
  },
  head: async ({ loaderData }) => {
    if (!loaderData?.page) return notFoundHead();
    const { buildLandingPageHead } = await import("@/lib/seo/landing-head");
    return buildLandingPageHead(loaderData.page, "ar");
  },
  component: ArLanding,
});

function ArLanding() {
  const { page } = Route.useLoaderData();
  // Eager landing shell — lazy+Suspense delayed text LCP on mobile lab runs.
  return <SeoLandingTemplate page={page} />;
}
