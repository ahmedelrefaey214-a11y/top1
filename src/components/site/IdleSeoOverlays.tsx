import { useEffect } from "react";

/**
 * Warm the `seo-overlays` chunk (landing copy) after first paint / first input.
 * Must not be on the critical path — landings still import it via their own routes.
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
    };

    window.addEventListener("pointerdown", onInteract, { once: true, passive: true });
    window.addEventListener("keydown", onInteract, { once: true });
    window.addEventListener("touchstart", onInteract, { once: true, passive: true });

    // Prefer interaction; idle only as a late fallback so LCP lab runs aren't competing with overlays.
    let idleId: number | undefined;
    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(() => load(), { timeout: 12000 });
    } else {
      idleId = window.setTimeout(load, 8000) as unknown as number;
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
