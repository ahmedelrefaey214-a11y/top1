import { useEffect } from "react";

function readGtmId(): string {
  if (typeof import.meta.env.VITE_GTM_ID === "string" && import.meta.env.VITE_GTM_ID.trim()) {
    return import.meta.env.VITE_GTM_ID.trim();
  }
  return "";
}

/** Loads Google Tag Manager only when VITE_GTM_ID is set — no impact when empty. */
export function GoogleTagManager() {
  const gtmId = readGtmId();

  useEffect(() => {
    if (!gtmId || typeof window === "undefined") return;

    const boot = () => {
      if (document.getElementById("gtm-script")) return;
      window.dataLayer = window.dataLayer ?? [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      const script = document.createElement("script");
      script.id = "gtm-script";
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
      document.head.appendChild(script);
    };

    const onInteract = () => boot();
    window.addEventListener("pointerdown", onInteract, { once: true, passive: true });
    window.addEventListener("keydown", onInteract, { once: true });
    window.addEventListener("scroll", onInteract, { once: true, passive: true });

    let idleId: number | undefined;
    if ("requestIdleCallback" in window) {
      idleId = window.requestIdleCallback(boot, { timeout: 30000 });
    } else {
      idleId = window.setTimeout(boot, 30000) as unknown as number;
    }

    return () => {
      window.removeEventListener("pointerdown", onInteract);
      window.removeEventListener("keydown", onInteract);
      window.removeEventListener("scroll", onInteract);
      if ("cancelIdleCallback" in window && typeof idleId === "number") {
        window.cancelIdleCallback(idleId);
      } else if (typeof idleId === "number") {
        window.clearTimeout(idleId);
      }
    };
  }, [gtmId]);

  if (!gtmId) return null;

  return (
    <noscript>
      <iframe
        title="Google Tag Manager"
        src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
      />
    </noscript>
  );
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}
