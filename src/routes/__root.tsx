import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { reportClientError } from "../lib/client-error-reporting";
import { SiteHeader } from "../components/site/SiteHeader";

const SiteFooter = lazy(() =>
  import("../components/site/SiteFooter").then((m) => ({ default: m.SiteFooter })),
);
const WhatsAppButton = lazy(() =>
  import("../components/site/WhatsAppButton").then((m) => ({ default: m.WhatsAppButton })),
);

/** Mount the float button after the first interactive window so it stays out of TBT. */
function DeferredWhatsAppButton() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 3500);
    return () => window.clearTimeout(timer);
  }, []);
  if (!ready) return null;
  return (
    <Suspense fallback={null}>
      <WhatsAppButton />
    </Suspense>
  );
}
const IdleSeoOverlays = lazy(() =>
  import("../components/site/IdleSeoOverlays").then((m) => ({ default: m.IdleSeoOverlays })),
);
const GoogleAnalytics = lazy(() =>
  import("../components/site/GoogleAnalytics").then((m) => ({ default: m.GoogleAnalytics })),
);
const GoogleTagManager = lazy(() =>
  import("../components/site/GoogleTagManager").then((m) => ({ default: m.GoogleTagManager })),
);
const MetaPixel = lazy(() =>
  import("../components/site/MetaPixel").then((m) => ({ default: m.MetaPixel })),
);
import { ToastProvider } from "../components/site/Toast";
import { SITE_NAME } from "@/lib/site-config";
import { rootJsonLdScripts } from "@/lib/seo";
import { CRITICAL_CSS } from "@/lib/seo/critical-css";
import { LocaleProvider, useT } from "@/providers/LocaleProvider";
import {
  applyDocumentLocale,
  DEFAULT_LOCALE,
  LOCALE_BOOTSTRAP_SCRIPT,
  readStoredLocale,
} from "@/lib/i18n/locale";
import { resolveRequestLocale } from "@/lib/i18n/request-locale";

function NotFoundComponent() {
  const m = useT();
  return (
    <div
      className="flex min-h-[70vh] flex-col items-center justify-center bg-background px-4 text-center"
      role="main"
      aria-labelledby="not-found-title"
    >
      <span className="eyebrow">{m.notFound.eyebrow}</span>
      <h1 id="not-found-title" className="mt-6 text-6xl md:text-7xl font-bold tracking-tight">
        {m.notFound.title}
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">{m.notFound.desc}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/ar" className="btn-primary">
          {m.notFound.home}
        </Link>
        <Link to="/ar/contact" className="btn-ghost">
          {m.notFound.contact}
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  const m = useT();
  useEffect(() => {
    reportClientError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <span className="eyebrow">{m.error.eyebrow}</span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">{m.error.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{m.error.desc}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="btn-primary"
          >
            {m.error.retry}
          </button>
          <a href="/ar" className="btn-ghost">
            {m.error.home}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async ({ location }) => ({
    locale: await resolveRequestLocale(location.pathname),
  }),
  head: () => {
    const meta: Array<Record<string, string>> = [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "author", content: SITE_NAME },
      { name: "theme-color", content: "#1149B0" },
      { name: "geo.region", content: "SA;AE" },
      { name: "geo.placename", content: "Saudi Arabia, United Arab Emirates" },
      {
        name: "DC.coverage",
        content: "Saudi Arabia; United Arab Emirates; Riyadh; Dubai; Abu Dhabi; Al-Qassim",
      },
    ];
    const gsc = import.meta.env.VITE_GSC_VERIFICATION?.trim();
    if (gsc) {
      meta.push({ name: "google-site-verification", content: gsc });
    }
    return {
      meta,
      links: [
        // Do not preload full CSS — it races the LCP hero; RootShell loads it async (media=print).
        // Above-the-fold only: body 400 + headings 700 (arabic). Latin subsets load with the deferred stylesheet.
        { rel: "preload", as: "font", type: "font/woff2", href: "/fonts/ibm-plex-sans-arabic-400-arabic.woff2", crossOrigin: "anonymous" },
        { rel: "preload", as: "font", type: "font/woff2", href: "/fonts/ibm-plex-sans-arabic-700-arabic.woff2", crossOrigin: "anonymous" },
        { rel: "icon", href: "/favicon.ico", sizes: "any" },
        { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
        { rel: "icon", type: "image/png", sizes: "16x16", href: "/favicon-16x16.png" },
        { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
        { rel: "shortcut icon", href: "/favicon.ico" },
      ],
      scripts: rootJsonLdScripts(),
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const locale = useRouterState({
    select: (s) => {
      const p = s.location.pathname;
      if (p === "/en" || p.startsWith("/en/")) return "en";
      return "ar";
    },
  });
  return (
    <html lang={locale} dir={locale === "en" ? "ltr" : "rtl"} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LOCALE_BOOTSTRAP_SCRIPT }} />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var p=location.pathname;if(p==='/admin'||p.indexOf('/admin/')===0)return;var id='G-KQB0TRPEL2';window.dataLayer=window.dataLayer||[];if(!window.gtag){window.gtag=function(){window.dataLayer.push(arguments);};window.gtag('js',new Date());window.gtag('config',id);}if(!document.getElementById('ga-gtag-script')){var s=document.createElement('script');s.id='ga-gtag-script';s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.appendChild(s);}}catch(e){}})();",
          }}
        />
        <style dangerouslySetInnerHTML={{ __html: CRITICAL_CSS }} />
        <HeadContent />
        {/* Non-blocking full CSS: start download immediately (media=print), swap to all on load.
            Vite's sync stylesheet is stripped in server.ts so this never blocks first paint. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){if(document.getElementById('app-full-css'))return;var l=document.createElement('link');l.id='app-full-css';l.rel='stylesheet';l.href=${JSON.stringify(appCss)};l.media='print';l.onload=function(){l.media='all'};document.head.appendChild(l)})();`,
          }}
        />
        <noscript>
          <link rel="stylesheet" href={appCss} />
        </noscript>
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const initialLocale = Route.useLoaderData()?.locale ?? DEFAULT_LOCALE;
  const isAdminRoute = useRouterState({ select: (s) => s.location.pathname.startsWith("/admin") });

  useEffect(() => {
    applyDocumentLocale(readStoredLocale());
  }, [isAdminRoute]);

  return (
    <QueryClientProvider client={queryClient}>
      <LocaleProvider initialLocale={initialLocale}>
        <ToastProvider>
          {/* Analytics + SEO overlays stay off the critical shell chunk. */}
          <Suspense fallback={null}>
            {!isAdminRoute ? <IdleSeoOverlays /> : null}
            {!isAdminRoute ? <GoogleAnalytics /> : null}
            {!isAdminRoute ? <MetaPixel /> : null}
            <GoogleTagManager />
          </Suspense>
          {isAdminRoute ? (
            <Outlet />
          ) : (
            <PublicShell />
          )}
        </ToastProvider>
      </LocaleProvider>
    </QueryClientProvider>
  );
}

function PublicShell() {
  return (
    <div className="site-shell flex min-h-screen flex-col overflow-x-clip">
      <SiteHeader />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Outlet />
      </main>
      <Suspense fallback={null}>
        <SiteFooter />
      </Suspense>
      <DeferredWhatsAppButton />
    </div>
  );
}
