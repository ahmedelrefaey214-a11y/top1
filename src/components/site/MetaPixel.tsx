import { useEffect } from "react";
import { useSiteSettings } from "@/hooks/use-cms";

function readPixelId(fromCms?: string | null): string {
  const cms = fromCms?.trim();
  if (cms) return cms;
  const fromEnv = import.meta.env.VITE_META_PIXEL_ID;
  if (typeof fromEnv === "string" && fromEnv.trim()) return fromEnv.trim();
  return "";
}

/**
 * Meta Pixel after hydration, within 1s, with no interaction required.
 * Skips boot when neither CMS nor VITE_META_PIXEL_ID has an ID.
 */
export function MetaPixel() {
  const { data: settings } = useSiteSettings();
  const pixelId = readPixelId(settings?.integrations?.metaPixelId);

  useEffect(() => {
    if (!pixelId || typeof window === "undefined") return;

    const boot = () => {
      if (document.getElementById("meta-pixel-script")) {
        window.fbq?.("track", "PageView");
        return;
      }
      if (!window.fbq) {
        const stub = function fbq() {
          // Official Meta stub: fbevents.js replays `queue`, not `q`.
          // eslint-disable-next-line prefer-rest-params
          if (stub.callMethod) stub.callMethod.apply(stub, arguments);
          else stub.queue.push(arguments);
        } as Window["fbq"] & {
          callMethod?: (...args: unknown[]) => void;
          queue: unknown[];
          loaded: boolean;
          version: string;
          push: Window["fbq"];
        };
        stub.push = stub;
        stub.loaded = true;
        stub.version = "2.0";
        stub.queue = [];
        window.fbq = stub;
        window._fbq = stub;
      }
      window.fbq.l = Date.now();
      window.fbq("init", pixelId);
      window.fbq("track", "PageView");

      const script = document.createElement("script");
      script.id = "meta-pixel-script";
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(script);
    };

    const timer = window.setTimeout(boot, 0);
    return () => window.clearTimeout(timer);
  }, [pixelId]);

  if (!pixelId) return null;

  return (
    <noscript>
      <img
        height="1"
        width="1"
        style={{ display: "none" }}
        src={`https://www.facebook.com/tr?id=${encodeURIComponent(pixelId)}&ev=PageView&noscript=1`}
        alt=""
      />
    </noscript>
  );
}

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & {
      q?: unknown[];
      queue?: unknown[];
      l?: number;
      loaded?: boolean;
      version?: string;
      callMethod?: (...args: unknown[]) => void;
      getState?: () => { pixels?: unknown[]; pixelInitializationTime?: number };
    };
    _fbq?: Window["fbq"];
  }
}
