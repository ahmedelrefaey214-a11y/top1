import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/routes/index";
import { heroMediaPreloadLinks } from "@/lib/cms/media-srcset";
import { absoluteImageUrl, buildStaticPageHead, resolveStaticPageOgImage } from "@/lib/seo";
import { resolveHomeHeroImageUrl } from "@/lib/site-images";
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
    const heroUrl = resolveHomeHeroImageUrl(
      loaderData?.hero?.heroImageUrlEn?.trim() || loaderData?.hero?.heroImageUrl?.trim() || "",
    );
    const image = resolveStaticPageOgImage("home", cms);
    const preloadTarget = heroUrl && !heroUrl.startsWith("data:") ? heroUrl : image;
    return buildStaticPageHead("home", "/", {
      cms,
      image: preloadTarget,
      extraLinks: heroMediaPreloadLinks(preloadTarget, absoluteImageUrl),
      locale: "en",
    });
  },
  component: Home,
});
