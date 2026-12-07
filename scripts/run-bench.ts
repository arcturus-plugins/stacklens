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

const run = spawnSync(process.execPath, ["--expose-gc", join(outdir, "bench.mjs")], { encoding: "utf8" });
process.stdout.write(run.stdout ?? "");
process.stderr.write(run.stderr ?? "");

if (run.status !== 0) process.exit(run.status ?? 1);

// A regression gate, not a stopwatch: the numbers below are ~3x the values this
// machine reports, so GC noise passes but a return to the 169 ms / 524 ms floor
// does not. Override with BENCH_MAX_MS for a slower machine.
const ceiling = Number(process.env.BENCH_MAX_MS ?? 150);
const expectations: Array<{ scenario: string; max: number }> = [
  { scenario: "typical", max: ceiling },
  { scenario: "script urls only", max: ceiling },
  { scenario: "dom only", max: 30 },
];

let failed = false;

for (const { scenario, max } of expectations) {
  const line = (run.stdout ?? "").split("\n").find((candidate) => candidate.startsWith(`${scenario}: `));
  const average = Number(/avg ([\d.]+)ms/.exec(line ?? "")?.[1]);

  if (!Number.isFinite(average)) {
    console.error(`bench: no result for "${scenario}"`);
    failed = true;
    continue;
  }

  if (average > max) {
    console.error(`bench: ${scenario} ${average.toFixed(1)}ms exceeds ${max}ms`);
    failed = true;
  }
}

if (failed) process.exit(1);
