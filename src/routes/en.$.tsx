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
    return { page };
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
