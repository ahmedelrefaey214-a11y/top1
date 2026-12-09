import { useEffect } from "react";

/**
 * Warm the `seo-overlays` chunk after first input (or very late idle).
 * Must not compete with LCP/TBT on the marketing critical path.
 */
export function IdleSeoOverlays() {
  useEffect(() => {
    let cancelled = false;
    const load = () => {
      if (cancelled) return;
      void import("@/lib/seo/landing-pages");
    };

    const onInteract = () => {
      cleanup();
      load();
    };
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
      cancelled = true;
      cleanup();
      if ("cancelIdleCallback" in window && typeof idleId === "number") {
        window.cancelIdleCallback(idleId);
      } else if (typeof idleId === "number") {
        window.clearTimeout(idleId);
      }
    };
  }, []);

  return null;
}
