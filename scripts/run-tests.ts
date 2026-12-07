// Bundles the TypeScript tests with vite and runs them in node.
// Out: the pass count on stdout, bundle in .tmp/engine.test.mjs; exit code 1
// when a check fails. No network.
// Run: pnpm test
import { mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { build } from "vite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outdir = join(root, ".tmp");

mkdirSync(outdir, { recursive: true });

await build({
  configFile: false,
  logLevel: "warn",
  resolve: { alias: { "@": join(root, "src") } },
  ssr: { target: "node", noExternal: true },
  build: {
    target: "node20",
    minify: false,
    emptyOutDir: false,
    outDir: outdir,
    lib: {
      entry: join(root, "tests", "engine.test.ts"),
      formats: ["es"],
      fileName: () => "engine.test.mjs",
    },
    rollupOptions: { output: { entryFileNames: "engine.test.mjs" } },
  },
});

const run = spawnSync(process.execPath, [join(outdir, "engine.test.mjs")], { stdio: "inherit" });
// Manifest checks read the built .output, so they run as their own process.
// Exit 2 means "no build present" — a warning, not a failure; CI builds first.
const manifest = spawnSync(process.execPath, [join(root, "scripts", "check-manifest.ts")], { stdio: "inherit", cwd: root });

if (manifest.status !== 0 && manifest.status !== 2) process.exit(1);
process.exit(run.status ?? 1);
