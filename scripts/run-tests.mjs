/**
 * Minimal test runner: bundles `tests/**\/*.test.ts` with esbuild (resolves `@/` tsconfig paths)
 * and runs them with Node's built-in `node:test`. No extra test dependencies.
 */
import { build } from "esbuild";
import { spawnSync } from "node:child_process";
import { readdirSync, rmSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const testsDir = join(root, "tests");
const outDir = join(root, "node_modules", ".cache", "unit-tests");

function findTests(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return findTests(full);
    return entry.name.endsWith(".test.ts") ? [full] : [];
  });
}

const entries = findTests(testsDir);
if (entries.length === 0) {
  console.error("No tests found in tests/");
  process.exit(1);
}

rmSync(outDir, { recursive: true, force: true });
await build({
  entryPoints: entries,
  outdir: outDir,
  outbase: testsDir,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node20",
  packages: "external",
  outExtension: { ".js": ".mjs" },
  define: { "import.meta.env.SSR": "true", "import.meta.env.DEV": "false" },
  logLevel: "warning",
});

const files = entries.map((file) =>
  join(outDir, relative(testsDir, file).replace(/\.ts$/, ".mjs")),
);
const result = spawnSync(process.execPath, ["--test", ...files], { stdio: "inherit" });
process.exit(result.status ?? 1);
