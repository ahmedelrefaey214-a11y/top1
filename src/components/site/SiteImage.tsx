import { cn } from "@/lib/utils";
import {
  CARD_MEDIA_WIDTHS,
  HERO_MEDIA_WIDTHS,
  isMediaPath,
  isStaticServiceImagePath,
  mediaSrcSet,
  mediaVariant,
  staticServiceImageSrcSet,
} from "@/lib/cms/media-srcset";
import { useT } from "@/providers/LocaleProvider";
import { useEffect, useRef, useState } from "react";

type SiteImageProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  wrapperClassName?: string;
  overlay?: boolean;
  fetchPriority?: "high" | "low" | "auto";
};

/** When the host supports format negotiation (e.g. Unsplash), prefer AVIF/WebP. */
function optimizedFormats(src: string | undefined): { avif?: string; webp?: string } | null {
  if (!src || src.startsWith("data:") || src.startsWith("blob:")) return null;
  try {
    if (!src.includes("images.unsplash.com")) return null;
    const webp = new URL(src);
    webp.searchParams.set("auto", "format");
    webp.searchParams.set("fm", "webp");
    const avif = new URL(src);
    avif.searchParams.set("auto", "format");
    avif.searchParams.set("fm", "avif");
    return { avif: avif.toString(), webp: webp.toString() };
  } catch {
    return null;
  }
}

function readImgStatus(img: HTMLImageElement): "loading" | "ready" | "error" {
  if (!img.src) return "error";
  if (!img.complete) return "loading";
  return img.naturalWidth > 0 ? "ready" : "error";
}

function isPriorityImage(
  loading: React.ImgHTMLAttributes<HTMLImageElement>["loading"],
  fetchPriority: "high" | "low" | "auto" | undefined,
) {
  return loading === "eager" || fetchPriority === "high";
}

export function SiteImage({
  className,
  wrapperClassName,
  overlay,
  alt,
  loading = "lazy",
  decoding = "async",
  fetchPriority,
  width,
  height,
  sizes,
  src,
  onLoad,
  onError,
  ...props
}: SiteImageProps) {
  const m = useT();
  const imgRef = useRef<HTMLImageElement | null>(null);
  const priority = isPriorityImage(loading, fetchPriority);
  // Priority/LCP images must be visible in SSR HTML — opacity-0 until JS was delaying LCP.
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    !src ? "error" : priority ? "ready" : "loading",
  );
  const unsplash = optimizedFormats(typeof src === "string" ? src : undefined);
  const media = typeof src === "string" && isMediaPath(src);
  const staticService = typeof src === "string" && isStaticServiceImagePath(src);
  const staticServiceSrcSet = staticService ? staticServiceImageSrcSet(src) : undefined;
  const widths = priority ? [...HERO_MEDIA_WIDTHS] : [...CARD_MEDIA_WIDTHS];
  const imgClassName = cn(
    "h-full w-full max-w-full object-cover",
    priority ? null : "transition-opacity duration-300",
    priority || status === "ready" ? "opacity-100" : "opacity-0",
    className,
  );
  const resolvedSizes =
    sizes ??
    (staticService
      ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      : loading === "eager"
        ? undefined
        : "(max-width: 768px) 100vw, 50vw");

  useEffect(() => {
    if (!src) {
      setStatus("error");
      return;
    }
    if (priority) {
      setStatus("ready");
      return;
    }
    setStatus("loading");
    // Cached / SSR-hydrated images often skip `onLoad` — sync from DOM.
    const img = imgRef.current;
    if (img) {
      const next = readImgStatus(img);
      if (next !== "loading") setStatus(next);
    }
  }, [src, priority]);

  const imgProps = {
    ref: imgRef,
    src: media && typeof src === "string" ? mediaVariant(src, widths[widths.length - 1]!, "jpeg") : src,
    alt: alt ?? "",
    loading,
    decoding,
    fetchPriority,
    width,
    height,
    sizes: resolvedSizes,
    className: imgClassName,
    onLoad: (e: React.SyntheticEvent<HTMLImageElement>) => {
      if (!priority) setStatus("ready");
      onLoad?.(e);
    },
    onError: (e: React.SyntheticEvent<HTMLImageElement>) => {
      setStatus("error");
      onError?.(e);
    },
    ...props,
  };

  return (
    <div className={cn("relative overflow-hidden bg-muted max-w-full", wrapperClassName)}>
      {!priority && status === "loading" ? (
        <div className="skeleton-block absolute inset-0" aria-hidden />
      ) : null}
      {status === "error" ? (
        <div
          className="absolute inset-0 grid place-items-center text-xs text-muted-foreground px-2 text-center"
          role="img"
          aria-label={alt || m.common.imageUnavailableAria}
        >
          {m.common.imageUnavailable}
        </div>
      ) : null}
      {src && status !== "error" ? (
        media && typeof src === "string" ? (
          <picture>
            {/* WebP only (+ JPEG fallback): AVIF encode is the heaviest /media CPU path. */}
            <source
              type="image/webp"
              srcSet={mediaSrcSet(src, widths, "webp")}
              sizes={resolvedSizes}
            />
            <img
              {...imgProps}
              srcSet={mediaSrcSet(src, widths, "jpeg")}
            />
          </picture>
        ) : unsplash ? (
          <picture>
            {unsplash.avif ? <source type="image/avif" srcSet={unsplash.avif} /> : null}
            {unsplash.webp ? <source type="image/webp" srcSet={unsplash.webp} /> : null}
            <img {...imgProps} />
          </picture>
        ) : staticServiceSrcSet ? (
          <img {...imgProps} srcSet={staticServiceSrcSet} />
        ) : (
          <img {...imgProps} />
        )
      ) : null}
      {overlay && (priority || status === "ready") ? (
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-foreground/50 via-foreground/10 to-transparent"
        />
      ) : null}
    </div>
  );
}
