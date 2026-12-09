import { createFileRoute, notFound } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { notFoundHead } from "@/lib/seo";

const NOINDEX_HEADERS = { "X-Robots-Tag": "noindex, nofollow" };

const SeoLandingTemplate = lazy(() =>
  import("@/components/seo/SeoLandingTemplate").then((m) => ({ default: m.SeoLandingTemplate })),
);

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
    return { page };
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
  return (
    <Suspense fallback={null}>
      <SeoLandingTemplate page={page} />
    </Suspense>
  );
}
