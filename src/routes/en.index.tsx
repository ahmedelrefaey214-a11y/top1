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
    const heroPreload = preloadTarget.includes("hero-top1-v3")
      ? [
          {
            rel: "preload",
            as: "image",
            type: "image/webp",
            href: "/hero-top1-v3-800.webp",
            fetchPriority: "high",
          },
        ]
      : [];
    return buildStaticPageHead("home", "/", {
      cms,
      image: preloadTarget,
      extraLinks: heroPreload,
      locale: "en",
    });
  },
  component: Home,
});
