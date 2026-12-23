import { createFileRoute, notFound } from "@tanstack/react-router";
import { notFoundHead } from "@/lib/seo";
import { SeoLandingTemplate } from "@/components/seo/SeoLandingTemplate";

const NOINDEX_HEADERS = { "X-Robots-Tag": "noindex, nofollow" };

export const Route = createFileRoute("/en/$")({
  loader: async ({ params }) => {
    const splat = ((params as { _splat?: string })._splat ?? (params as { "*": string })["*"] ?? "").replace(
      /^\/+|\/+$/g,
      "",
    );
    if (!splat) throw notFound({ headers: NOINDEX_HEADERS });
    const path = `/${splat}`;
    const { getLandingPageByPath } = await import("@/lib/seo/landing-pages");
    const page = getLandingPageByPath(path);
    if (!page) throw notFound({ headers: NOINDEX_HEADERS });
    const { loadCityArticlePostsFn } = await import("@/lib/seo/cms-seo.functions");
    const { withCityArticleLinks } = await import("@/lib/seo/city-article-links");
    const withArticles = withCityArticleLinks(page, await loadCityArticlePostsFn(), "en");
    if (withArticles.path !== "/web-design-saudi-arabia") return { page: withArticles };
    const englishLabels: Record<string, string> = {
      "/blog/best-website-design-company-saudi-arabia": "Best website design company in Saudi Arabia",
      "/blog/custom-website-development-company-saudi-arabia": "Custom website development in Saudi Arabia",
      "/blog/ecommerce-store-design-company-saudi-arabia": "Ecommerce store design in Saudi Arabia",
      "/blog/tourism-website-design-saudi-arabia": "Tourism website design in Saudi Arabia",
    };
    return {
      page: {
        ...withArticles,
        relatedLinks: (withArticles.relatedLinks ?? []).map((link) => ({
          ...link,
          label: englishLabels[link.href] ?? link.label,
        })),
      },
    };
  },
  head: async ({ loaderData }) => {
    if (!loaderData?.page) return notFoundHead();
    const { buildLandingPageHead } = await import("@/lib/seo/landing-head");
    return buildLandingPageHead(loaderData.page, "en");
  },
  component: EnLanding,
});

function EnLanding() {
  const { page } = Route.useLoaderData();
  return <SeoLandingTemplate page={page} />;
}
