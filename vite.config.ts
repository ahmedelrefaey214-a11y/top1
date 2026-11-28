import path from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";

const deployTarget = process.env.DEPLOY_TARGET?.trim().toLowerCase();
const nitroPreset =
  deployTarget === "hostinger" || deployTarget === "node"
    ? "node-server"
    : deployTarget === "static"
      ? "static"
      : "vercel";

/** Public ISR TTL (seconds). 30 min fallback; on-demand via Publish & Refresh / blog save. */
const PUBLIC_ISR_SECONDS = 1800;

/**
 * Hybrid phase 1 (Vercel only): CDN/ISR for public locale pages.
 * More specific `isr: false` rules win for admin/api/media/contact.
 * `allowQuery: []` avoids fragmenting cache on utm_* etc.
 */
const hybridRouteRules =
  nitroPreset === "vercel"
    ? {
        "/admin/**": { isr: false },
        "/api/**": { isr: false },
        "/media/**": { isr: false },
        "/ar/contact": { isr: false },
        "/en/contact": { isr: false },
        "/ar/contact/**": { isr: false },
        "/en/contact/**": { isr: false },
        "/contact": { isr: false },
        "/ar": { isr: { expiration: PUBLIC_ISR_SECONDS, allowQuery: [] } },
        "/en": { isr: { expiration: PUBLIC_ISR_SECONDS, allowQuery: [] } },
        "/ar/services": { isr: { expiration: PUBLIC_ISR_SECONDS, allowQuery: [] } },
        "/en/services": { isr: { expiration: PUBLIC_ISR_SECONDS, allowQuery: [] } },
        "/ar/services/**": { isr: { expiration: PUBLIC_ISR_SECONDS, allowQuery: [] } },
        "/en/services/**": { isr: { expiration: PUBLIC_ISR_SECONDS, allowQuery: [] } },
        "/ar/blog": { isr: { expiration: PUBLIC_ISR_SECONDS, allowQuery: [] } },
        "/en/blog": { isr: { expiration: PUBLIC_ISR_SECONDS, allowQuery: [] } },
        "/ar/blog/**": { isr: { expiration: PUBLIC_ISR_SECONDS, allowQuery: [] } },
        "/en/blog/**": { isr: { expiration: PUBLIC_ISR_SECONDS, allowQuery: [] } },
        // SEO landings + remaining public pages under /ar|/en (except contact above)
        "/ar/**": { isr: { expiration: PUBLIC_ISR_SECONDS, allowQuery: [] } },
        "/en/**": { isr: { expiration: PUBLIC_ISR_SECONDS, allowQuery: [] } },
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
    server: {
      host: "::",
      port: 5173,
    },
    plugins,
  };
});
