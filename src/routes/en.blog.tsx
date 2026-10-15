import { createFileRoute } from "@tanstack/react-router";
import { Blog, isBlogPostPathname } from "@/routes/blog";
import { loadBlogRouteSeoFn } from "@/lib/seo/cms-seo.functions";
import { clientNetworkFallback } from "@/lib/router/client-network-fallback";
import { buildBlogListingHead } from "@/lib/seo/static-page-head";

export const Route = createFileRoute("/en/blog")({
  loader: ({ location }) =>
    isBlogPostPathname(location.pathname)
      ? { cms: null, posts: [] }
      : clientNetworkFallback(() => loadBlogRouteSeoFn()),
  head: ({ loaderData, matches }) => {
    if (matches.some((m) => (m.routeId as string).endsWith("/blog/$slug"))) return {};
    return buildBlogListingHead(loaderData ?? { cms: null, posts: [] }, "en");
  },
  component: Blog,
});
