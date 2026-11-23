import {
  SITE_LOGO_LIGHT_URL,
  SITE_LOGO_MARK_LIGHT_URL,
  SITE_LOGO_MARK_URL,
  SITE_LOGO_URL,
  SITE_NAME,
} from "@/lib/site-config";
import { useSiteSettings } from "@/hooks/use-cms";
import { cn } from "@/lib/utils";

type SiteLogoProps = {
  className?: string;
  imageClassName?: string;
  /** Show text name next to logo — off by default (wordmark is in the artwork). */
  showName?: boolean;
  /** Full wordmark logo vs compact mark. */
  variant?: "full" | "mark";
  /** Use light artwork on dark backgrounds. */
  tone?: "default" | "light";
  /** Override loading — footer should stay lazy to avoid competing LCP preloads. */
  loading?: "eager" | "lazy";
};

const FULL_LOGO = {
  default: {
    webpSrcSet: "/brand/logo-200.webp 200w, /brand/logo-400.webp 400w",
    pngSrcSet: "/brand/logo-200.png 200w, /brand/logo-400.png 400w",
    fallback: "/brand/logo-400.png",
  },
  light: {
    webpSrcSet: "/brand/logo-light-200.webp 200w, /brand/logo-light-400.webp 400w",
    pngSrcSet: "/brand/logo-light-200.png 200w, /brand/logo-light-400.png 400w",
    fallback: "/brand/logo-light-400.png",
  },
} as const;

export function SiteLogo({
  className,
  imageClassName,
  showName = false,
  variant = "full",
  tone = "default",
  loading,
}: SiteLogoProps) {
  const { data: settings } = useSiteSettings();
  const brandName = settings?.siteName || SITE_NAME;
  const resolvedLoading = loading ?? (tone === "light" ? "lazy" : "eager");

  const markUrl =
    tone === "light" ? SITE_LOGO_MARK_LIGHT_URL : SITE_LOGO_MARK_URL;
  const fullPack = tone === "light" ? FULL_LOGO.light : FULL_LOGO.default;
  // CMS custom logoUrl (if ever set to non-default) — keep simple <img>.
  const cmsLogo = settings?.logoUrl?.trim();
  const useOptimizedFull =
    variant === "full" &&
    (!cmsLogo || cmsLogo === SITE_LOGO_URL || cmsLogo === SITE_LOGO_LIGHT_URL);

  return (
    <span className={cn("flex items-center gap-2.5 min-w-0", className)}>
      {variant === "mark" ? (
        <img
          src={markUrl}
          alt={brandName}
          className={cn(
            "h-9 w-9 shrink-0 object-contain object-center bg-transparent",
            imageClassName,
          )}
          width={72}
          height={72}
          decoding="async"
          loading={resolvedLoading}
        />
      ) : useOptimizedFull ? (
        <picture>
          <source type="image/webp" srcSet={fullPack.webpSrcSet} sizes="176px" />
          <img
            src={fullPack.fallback}
            srcSet={fullPack.pngSrcSet}
            sizes="176px"
            alt={brandName}
            className={cn(
              "h-11 w-auto max-w-[9.5rem] shrink-0 object-contain object-center bg-transparent sm:h-12 sm:max-w-[11rem]",
              imageClassName,
            )}
            width={176}
            height={48}
            decoding="async"
            loading={resolvedLoading}
            fetchPriority={resolvedLoading === "eager" ? "low" : undefined}
          />
        </picture>
      ) : (
        <img
          src={cmsLogo || (tone === "light" ? SITE_LOGO_LIGHT_URL : SITE_LOGO_URL)}
          alt={brandName}
          className={cn(
            "h-11 w-auto max-w-[9.5rem] shrink-0 object-contain object-center bg-transparent sm:h-12 sm:max-w-[11rem]",
            imageClassName,
          )}
          width={176}
          height={48}
          decoding="async"
          loading={resolvedLoading}
        />
      )}
      {showName && (
        <span
          dir="ltr"
          className="font-display truncate text-base font-bold tracking-tight text-primary sm:text-lg"
        >
          {brandName}
        </span>
      )}
    </span>
  );
}
