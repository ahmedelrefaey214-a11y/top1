import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/routes/index";
import { absoluteImageUrl, buildStaticPageHead, resolveStaticPageOgImage } from "@/lib/seo";
import {
  loadHomeBundleFn,
  loadHomeHeroSettingsFn,
  loadPublishedPageSeoFn,
} from "@/lib/seo/cms-seo.functions";
import { clientNetworkFallback } from "@/lib/router/client-network-fallback";

export const Route = createFileRoute("/en/")({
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
    const heroUrl =
      loaderData?.hero?.heroImageUrlEn?.trim() || loaderData?.hero?.heroImageUrl?.trim() || "";
    const image = resolveStaticPageOgImage("home", cms);
    const preloadHref =
      heroUrl && !heroUrl.startsWith("data:") ? absoluteImageUrl(heroUrl) : absoluteImageUrl(image);
    const extraLinks =
      preloadHref && !preloadHref.startsWith("data:")
        ? [{ rel: "preload", as: "image", href: preloadHref, fetchPriority: "high" }]
        : undefined;
    return buildStaticPageHead("home", "/", {
      cms,
      image: heroUrl && !heroUrl.startsWith("data:") ? heroUrl : image,
      extraLinks,
      locale: "en",
    });
  },
  component: Home,
});
