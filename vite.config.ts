import path from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import { CONTENT_ISR_SECONDS, LONG_ISR_SECONDS } from "./src/lib/seo/isr-ttl";

const deployTarget = process.env.DEPLOY_TARGET?.trim().toLowerCase();
const nitroPreset =
  deployTarget === "hostinger" || deployTarget === "node"
    ? "node-server"
    : deployTarget === "static"
      ? "static"
      : "vercel";

const contentIsr = { expiration: CONTENT_ISR_SECONDS, allowQuery: [] as string[] };
const longIsr = { expiration: LONG_ISR_SECONDS, allowQuery: [] as string[] };

/**
 * Hybrid ISR (Vercel only).
 * More specific rules win over `/ar/**` and `/en/**` catch-alls.
 * - Content (~6h): home, services, portfolio, blog, contact, sitemap
 * - Long (~1d): about, privacy, terms + SEO landings (via catch-all)
 * - Dynamic: admin, api, media — form POST stays on /api/leads
 */
const hybridRouteRules =
  nitroPreset === "vercel"
    ? {
        "/admin/**": { isr: false },
        "/api/**": { isr: false },
        "/media/**": { isr: false },

        "/ar": { isr: contentIsr },
        "/en": { isr: contentIsr },
        "/ar/services": { isr: contentIsr },
        "/en/services": { isr: contentIsr },
        "/ar/services/**": { isr: contentIsr },
        "/en/services/**": { isr: contentIsr },
        "/ar/portfolio": { isr: contentIsr },
        "/en/portfolio": { isr: contentIsr },
        "/ar/portfolio/**": { isr: contentIsr },
        "/en/portfolio/**": { isr: contentIsr },
        "/ar/blog": { isr: contentIsr },
        "/en/blog": { isr: contentIsr },
        "/ar/blog/**": { isr: contentIsr },
        "/en/blog/**": { isr: contentIsr },
        "/ar/contact": { isr: contentIsr },
        "/en/contact": { isr: contentIsr },
        "/ar/contact/**": { isr: contentIsr },
        "/en/contact/**": { isr: contentIsr },
        "/contact": { isr: contentIsr },
        "/sitemap.xml": { isr: contentIsr },

        "/ar/about": { isr: longIsr },
        "/en/about": { isr: longIsr },
        "/ar/privacy": { isr: longIsr },
        "/en/privacy": { isr: longIsr },
        "/ar/terms": { isr: longIsr },
        "/en/terms": { isr: longIsr },

        // SEO landings + authors + any other public locale pages
        "/ar/**": { isr: longIsr },
        "/en/**": { isr: longIsr },
      }
    : {};

export default defineConfig(({ command, mode }) => {
  // Load all env keys (VITE_* + FIREBASE_* etc.) into process.env for SSR/API routes.
  // Dynamic import.meta.env[key] is NOT replaced by Vite `define` — server must use process.env.
  const env = loadEnv(mode, process.cwd(), "");
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }

  const envDefine: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    if (key.startsWith("VITE_")) {
      envDefine[`import.meta.env.${key}`] = JSON.stringify(value);
    }
  }

  const revalidateSecret =
    process.env.REVALIDATE_SECRET?.trim() ||
    process.env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim() ||
    "";

  const plugins = [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      importProtection: {
        behavior: "error",
        client: {
          files: ["**/server/**"],
          specifiers: ["server-only"],
        },
      },
      server: { entry: "server" },
    }),
    react(),
  ];

  if (command === "build") {
    plugins.push(
      nitro({
        preset: nitroPreset,
        // Precompress static assets so local node preview matches CDN gzip transfer sizes.
        compressPublicAssets: true,
        routeRules: hybridRouteRules,
        ...(nitroPreset === "vercel" && revalidateSecret
          ? {
              vercel: {
                config: {
                  bypassToken: revalidateSecret,
                },
              },
            }
          : {}),
      }),
    );
  }

  return {
    define: envDefine,
    css: {
      transformer: "lightningcss",
    },
    resolve: {
      alias: {
        "@": path.resolve(process.cwd(), "src"),
      },
      dedupe: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-query",
        "@tanstack/query-core",
      ],
    },
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react-dom/client",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
      ],
    },
    build: {
      // Vite-level filter (SSR TanStack may still emit preloads — stripped again in server.ts).
      modulePreload: {
        resolveDependencies(_filename, deps) {
          return deps.filter(
            (dep) =>
              dep.includes("vendor-react-dom") ||
              dep.includes("rolldown-runtime") ||
              /\/index-[^/]+\.js$/.test(dep),
          );
        },
      },
      rollupOptions: {
        output: {
          // Fold micros into named chunks; keep react-dom critical; park landing copy alone.
          experimentalMinChunkSize: 12_000,
          manualChunks(id) {
            const norm = id.replace(/\\/g, "/");
            // Landing copy only — idle/interaction via IdleSeoOverlays; never modulepreload.
            if (
              norm.includes("/src/lib/seo/landing-pages") ||
              norm.includes("/src/lib/seo/landing-head") ||
              norm.includes("/src/lib/i18n/landing-en") ||
              norm.includes("/src/lib/i18n/localize-landing")
            ) {
              return "seo-overlays";
            }
            // Keep lucide / admin helpers out of the marketing shell.
            if (norm.includes("/lucide-react/")) return "vendor-icons";
            if (norm.includes("/src/lib/cms/admin-utils") || norm.includes("/src/lib/cms/icons")) {
              return "vendor-icons";
            }
            // CMS locale tables are large and mostly unused on first paint — keep off app-shell.
            if (
              norm.includes("/src/lib/i18n/localize-cms") ||
              norm.includes("/src/lib/i18n/blog-copy") ||
              norm.includes("/src/lib/i18n/cms-en") ||
              norm.includes("/src/lib/i18n/cms-misc-en")
            ) {
              return "cms-i18n";
            }
            // Hydration shell (not preloaded): UI messages + SEO helpers used on every public page.
            if (norm.includes("/src/lib/i18n/messages")) {
              return "app-shell";
            }
            if (
              norm.includes("/src/lib/seo/") &&
              !norm.includes("landing-pages") &&
              !norm.includes("landing-head")
            ) {
              return "app-shell";
            }
            if (norm.includes("/src/lib/utils") || norm.includes("/src/utils")) {
              return "app-shell";
            }
            if (norm.includes("tailwind-merge") || norm.includes("/clsx/") || norm.includes("/class-variance")) {
              return "app-shell";
            }
            if (!norm.includes("node_modules")) return;
            if (
              norm.includes("/react-dom/") ||
              norm.includes("/scheduler/") ||
              norm.includes("/node_modules/react/")
            ) {
              return "vendor-react-dom";
            }
            if (norm.includes("/@tanstack/react-router") || norm.includes("/@tanstack/router-core")) {
              return "app-shell";
            }
            if (norm.includes("/@tanstack/react-query") || norm.includes("/@tanstack/query-core")) {
              return "app-shell";
            }
            // Admin-heavy: keep off the marketing critical path.
            if (norm.includes("@firebase/firestore") || norm.includes("/firebase/firestore")) {
              return "vendor-firestore";
            }
            if (norm.includes("@firebase/auth") || norm.includes("/firebase/auth")) {
              return "vendor-firebase-auth";
            }
            if (norm.includes("/firebase/") || norm.includes("/@firebase/")) return "vendor-firebase";
          },
        },
      },
    },
    server: {
      host: "::",
      port: 5173,
    },
    plugins,
  };
});
