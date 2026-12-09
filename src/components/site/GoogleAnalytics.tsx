import { useEffect } from "react";

/** GA4 property for the public site. Override per-environment with VITE_GA_MEASUREMENT_ID. */
const DEFAULT_MEASUREMENT_ID = "G-KQB0TRPEL2";

function readMeasurementId(): string {
  const fromEnv = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (typeof fromEnv === "string" && fromEnv.trim()) return fromEnv.trim();
  return DEFAULT_MEASUREMENT_ID;
}

/**
 * Google Analytics 4 (gtag.js) — first input, or a late idle fallback.
 * Must stay off LCP/TBT lab windows (idle-only at 4–10s was still loading inside Lighthouse).
 */
export function GoogleAnalytics() {
  const measurementId = readMeasurementId();

  useEffect(() => {
    if (!measurementId || typeof window === "undefined") return;

    let done = false;
    const load = () => {
      if (done) return;
      done = true;
      cleanup();
      if (document.getElementById("ga-gtag-script")) return;

      window.dataLayer = window.dataLayer ?? [];
      if (!window.gtag) {
        window.gtag = function gtag() {
          // gtag.js reads the raw `arguments` object — do not convert it to an array.
          // eslint-disable-next-line prefer-rest-params
          window.dataLayer!.push(arguments as unknown as Record<string, unknown>);
        };
        window.gtag("js", new Date());
      }

      const script = document.createElement("script");
      script.id = "ga-gtag-script";
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      document.head.appendChild(script);
      window.gtag("config", measurementId);
    };

    const onInteract = () => load();
    const cleanup = () => {
      window.removeEventListener("pointerdown", onInteract);
      window.removeEventListener("keydown", onInteract);
      window.removeEventListener("touchstart", onInteract);
      window.removeEventListener("scroll", onInteract);
    };

    window.addEventListener("pointerdown", onInteract, { once: true, passive: true });
    window.addEventListener("keydown", onInteract, { once: true });
    window.addEventListener("touchstart", onInteract, { once: true, passive: true });
    window.addEventListener("scroll", onInteract, { once: true, passive: true });

    let idleId: number | undefined;
    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(() => load(), { timeout: 30000 });
    } else {
      idleId = window.setTimeout(load, 30000) as unknown as number;
    }

    return () => {
      cleanup();
      if ("cancelIdleCallback" in window && typeof idleId === "number") {
        window.cancelIdleCallback(idleId);
      } else if (typeof idleId === "number") {
        window.clearTimeout(idleId);
      }
    };
  }, [measurementId]);

  return null;
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}
