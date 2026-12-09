import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/routes/index";
import { buildStaticPageHead, resolveStaticPageOgImage } from "@/lib/seo";
import { resolveHomeHeroImageUrl } from "@/lib/site-images";
import {
  loadHomeBundleFn,
  loadHomeHeroSettingsFn,
  loadPublishedPageSeoFn,
} from "@/lib/seo/cms-seo.functions";
import { clientNetworkFallback } from "@/lib/router/client-network-fallback";

export const Route = createFileRoute("/ar/")({
  loader: () =>
    clientNetworkFallback(async () => {
      const [cms, hero, homeBundle] = await Promise.all([
        loadPublishedPageSeoFn({ data: { slug: "home" } }),
        loadHomeHeroSettingsFn(),
        loadHomeBundleFn(),
      ]);
      return { cms, hero, homeBundle };
    }),
  head: ({ loaderData }) => {
    const cms = loaderData?.cms;
    const heroUrl = resolveHomeHeroImageUrl(loaderData?.hero?.heroImageUrl?.trim() || "");
    const image = resolveStaticPageOgImage("home", cms);
    // React 19 already emits <link rel=preload as=image> from the eager hero <img srcSet>.
    // Do not add a second preload via extraLinks (was duplicating in <head>).
    const preloadTarget = heroUrl && !heroUrl.startsWith("data:") ? heroUrl : image;
    return buildStaticPageHead("home", "/", {
      cms,
      image: preloadTarget,
      locale: "ar",
    });
  },
  component: Home,
});
