import { useEffect } from "react";

/**
 * Warm `seo-overlays` after first input, or after a hard delay.
 * No requestIdleCallback — it runs too soon after FCP and shows up in Lighthouse TBT.
 */
export function IdleSeoOverlays() {
  useEffect(() => {
    let cancelled = false;
    const load = () => {
      if (cancelled) return;
      cancelled = true;
      cleanup();
      window.clearTimeout(timer);
      void import("@/lib/seo/landing-pages");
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

    const timer = window.setTimeout(load, 20000);

    return () => {
      cancelled = true;
      cleanup();
      window.clearTimeout(timer);
    };
  }, []);

  return null;
}
