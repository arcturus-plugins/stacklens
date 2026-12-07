// Fetches real pages, builds the same signals the extension collects from the
// network layer and the dom, then prints what the database recognises.
// Injection based signals (js globals, mounted instances, computed styles) are
// out of reach here, so those rules are not exercised by this script.
// Out: stdout plus .tmp/live-check.json; the site list is hard-coded below.
// Run: pnpm verify
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { build } from "vite";
import type { Database, Detection, PageSignals } from "../src/engine/types.ts";
import { errorText, jsonText } from "./lib/json.ts";

/** The two entry points tests/harness.ts re-exports from the engine. */
interface Harness {
  analyze(input: Partial<PageSignals> & { url: string }, database: Database): Detection[];
  loadDatabase(): Database;
}

/** One page in .tmp/live-check.json. */
interface ScanRow {
  url: string;
  status?: number;
  elapsed?: number;
  htmlBytes?: number;
  detections?: { name: string; version: string }[];
  error?: string;
}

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
    lib: {
      entry: join(root, "tests", "harness.ts"),
      formats: ["es"],
      fileName: () => "harness.mjs",
    },
    rollupOptions: { output: { entryFileNames: "harness.mjs" } },
  },
});

const { analyze, loadDatabase } = (await import(pathToFileURL(join(outdir, "harness.mjs")).href)) as unknown as Harness;
const database = loadDatabase();

const sites = [
  "https://wordpress.org",
  "https://www.drupal.org",
  "https://getbootstrap.com",
  "https://tailwindcss.com",
  "https://jquery.com",
  "https://cn.vuejs.org",
  "https://element-plus.org",
  "https://www.naiveui.com",
  "https://react.dev",
  "https://angular.dev",
  "https://svelte.dev",
  "https://nextjs.org",
  "https://nuxt.com",
  "https://astro.build",
  "https://vite.dev",
  "https://www.bilibili.com",
  "https://www.aliyun.com",
  "https://www.tencent.com",
  "https://www.shopify.com",
  "https://www.discuz.net",
  "https://gitee.com",
  "https://www.oschina.net",
  "https://www.php.net",
  "https://www.python.org",
  "https://docs.djangoproject.com",
  "https://laravel.com",
];

function decode(html: string): string {
  return html
    .replace(/&amp;/g, "&")
    .replace(/&#x2F;/g, "/")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function stripTags(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Page network signals, the subset this script can collect without a browser. */
interface Collected {
  scriptSrc: string[];
  styleSrc: string[];
  meta: Record<string, string[]>;
  scripts: string[];
  cookies: Record<string, string[]>;
}

function collect(html: string, cookieNames: string[]): Collected {
  const scriptSrc = [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)].map((m) => decode(m[1] ?? ""));

  const styleSrc = [...html.matchAll(/<link\b[^>]*>/gi)]
    .filter((m) => /rel\s*=\s*["'][^"']*stylesheet/i.test(m[0]))
    .map((m) => decode(/href\s*=\s*["']([^"']+)["']/i.exec(m[0])?.[1] ?? ""))
    .filter(Boolean);

  const meta: Record<string, string[]> = {};
  for (const tag of html.matchAll(/<meta\b[^>]*>/gi)) {
    const name = /name\s*=\s*["']([^"']+)["']/i.exec(tag[0])?.[1];
    const content = /content\s*=\s*["']([^"']*)["']/i.exec(tag[0])?.[1];
    if (!name || content === undefined) continue;
    (meta[name.toLowerCase()] ??= []).push(content.slice(0, 300));
  }

  const scripts = [...html.matchAll(/<script\b(?![^>]*\bsrc)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => stripTags(m[1] ?? "").slice(0, 2000)).filter((body) => body.length > 8);

  const cookies: Record<string, string[]> = {};
  for (const name of cookieNames) cookies[name] = [""];

  return { scriptSrc, styleSrc, meta, scripts, cookies };
}

function normaliseHeaders(response: Response): { headers: Record<string, string[]>; cookieNames: string[] } {
  const headers: Record<string, string[]> = {};
  const cookieNames: string[] = [];

  for (const [key, value] of response.headers) {
    (headers[key.toLowerCase()] ??= []).push(value.slice(0, 400));
  }

  for (const raw of response.headers.getSetCookie?.() ?? []) {
    const name = raw.split("=")[0]?.trim().toLowerCase();
    if (name) cookieNames.push(name);
  }

  return { headers, cookieNames };
}

const report: ScanRow[] = [];
let versioned = 0;
let detections = 0;

for (const url of sites) {
  const started = Date.now();

  try {
    const response = await fetch(url, {
      redirect: "follow",
      headers: { "user-agent": "Mozilla/5.0 (compatible; StackLens verification)" },
      signal: AbortSignal.timeout(25000),
    });
    const html = await response.text();
    const { headers, cookieNames } = normaliseHeaders(response);
    const collected = collect(html, cookieNames);

    const result = analyze(
      {
        url: response.url,
        meta: collected.meta,
        cookies: collected.cookies,
        headers,
        scriptSrc: collected.scriptSrc,
        styleSrc: collected.styleSrc,
        scripts: collected.scripts,
        protocol: "",
        js: {},
        runtime: {},
        dom: {},
      },
      database,
    );

    const elapsed = Date.now() - started;
    const withVersion = result.filter((entry) => entry.version);
    detections += result.length;
    versioned += withVersion.length;

    console.log(`\n${url}  ${response.status}  ${result.length} found  ${elapsed}ms  ${html.length} bytes`);
    console.log(`  ${result.map((entry) => (entry.version ? `${entry.name} ${entry.version}` : entry.name)).join(", ") || "-"}`);

    report.push({
      url,
      status: response.status,
      elapsed,
      htmlBytes: html.length,
      detections: result.map((entry) => ({ name: entry.name, version: entry.version })),
    });
  } catch (error) {
    console.log(`\n${url}  FAILED  ${errorText(error)}`);
    report.push({ url, error: errorText(error) });
  }
}

console.log(`\n${report.filter((entry) => !entry.error).length}/${sites.length} pages scanned, ${detections} detections, ${versioned} with a version`);

writeFileSync(join(outdir, "live-check.json"), jsonText(report), "utf8");
