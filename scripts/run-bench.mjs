// Bundles tests/bench.ts with vite and runs it in node.
// Out: per-scenario milliseconds on stdout, bundle in .tmp/bench.mjs. No network.
// Run: pnpm bench
import { mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { build } from "vite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outdir = join(root, ".tmp");
mkdirSync(outdir, { recursive: true });

await build({
  configFile: false,
  logLevel: "error",
  resolve: { alias: { "@": join(root, "src") } },
  ssr: { target: "node", noExternal: true },
  build: {
    target: "node20",
    minify: false,
    emptyOutDir: false,
    outDir: outdir,
    lib: { entry: join(root, "tests", "bench.ts"), formats: ["es"], fileName: () => "bench.mjs" },
    rollupOptions: { output: { entryFileNames: "bench.mjs" } },
  },
});

const run = spawnSync(process.execPath, ["--expose-gc", join(outdir, "bench.mjs")], { stdio: "inherit" });
process.exit(run.status ?? 1);
