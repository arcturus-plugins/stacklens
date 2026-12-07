// Capture reproducible signal digests from real pages so the engine can be
// regression-tested offline. Each fixture stores only public page signals and
// the detections the current database produces from them.
// Plain HTTP fetch plus regex, no browser, so js/dom/runtime channels are absent.
// Out: tests/fixtures/live-snapshots.json, consumed by tests/live-regression.test.ts.
// Run: pnpm snapshot:live
//
// Usage: node scripts/snapshot-live.ts [--sites tests/sites/live-sites.json] [--limit N]
import { mkdirSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { build } from "vite";
import type { Database, Detection, PageSignals } from "../src/engine/types.ts";
import { argValue as parseArg } from "./lib/args.ts";
import { errorText, jsonText } from "./lib/json.ts";

/** The two entry points tests/harness.ts re-exports from the engine. */
interface Harness {
  analyze(input: PageSignals, database: Database): Detection[];
  loadDatabase(): Database;
}

/** A site list entry from tests/sites/live-sites.json. */
interface SiteEntry {
  url: string;
  category?: string;
}

/** One frozen fixture: page signals plus what the database detected then. */
interface Fixture {
  url: string;
  finalUrl: string;
  category: string | undefined;
  status: number;
  capturedAt: string;
  signals: PageSignals;
  detections: { name: string; version: string }[];
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const arg = (name: string, fallback: string): string => parseArg(args, `--${name}`, fallback);

const sitesFile = join(ROOT, arg("sites", "tests/sites/live-sites.json"));
const limit = Number(arg("limit", "0")) || Infinity;
const outFile = join(ROOT, "tests/fixtures/live-snapshots.json");

await build({
  configFile: false,
  logLevel: "error",
  resolve: { alias: { "@": join(ROOT, "src") } },
  ssr: { target: "node", noExternal: true },
  build: {
    target: "node20",
    minify: false,
    emptyOutDir: false,
    outDir: join(ROOT, ".tmp"),
    lib: { entry: join(ROOT, "tests", "harness.ts"), formats: ["es"], fileName: () => "harness.mjs" },
    rollupOptions: { output: { entryFileNames: "harness.mjs" } },
  },
});

const { analyze, loadDatabase } = (await import(pathToFileURL(join(ROOT, ".tmp", "harness.mjs")).href)) as unknown as Harness;
const database = loadDatabase();

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36 Edg/159.0.0.0";

function decode(html: string): string {
  return html
    .replace(/&amp;/g, "&")
    .replace(/&#x2F;/g, "/")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function stripTags(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Everything the network layer can observe, before the injected collector runs. */
interface Collected {
  scriptSrc: string[];
  styleSrc: string[];
  meta: Record<string, string[]>;
  scripts: string[];
  comments: string[];
  text: string;
  cookies: Record<string, string[]>;
  headers: Record<string, string[]>;
}

function collect(html: string, cookieNames: string[], response: Response): Collected {
  const scriptSrc = [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)].map((m) => decode(m[1] ?? "")).slice(0, 120);

  const styleSrc = [...html.matchAll(/<link\b[^>]*>/gi)]
    .filter((m) => /rel\s*=\s*["'][^"']*stylesheet/i.test(m[0]))
    .map((m) => decode(/href\s*=\s*["']([^"']+)["']/i.exec(m[0])?.[1] ?? ""))
    .filter(Boolean)
    .slice(0, 40);

  const meta: Record<string, string[]> = {};
  for (const tag of html.matchAll(/<meta\b[^>]*>/gi)) {
    const name = /name\s*=\s*["']([^"']+)["']/i.exec(tag[0])?.[1] || /property\s*=\s*["']([^"']+)["']/i.exec(tag[0])?.[1];
    const content = /content\s*=\s*["']([^"']*)["']/i.exec(tag[0])?.[1];
    if (!name || content === undefined) continue;
    (meta[name.toLowerCase()] ??= []).push(decode(content).slice(0, 300));
  }

  const scripts = [...html.matchAll(/<script\b(?![^>]*\bsrc)[^>]*>([\s\S]*?)<\/script>/gi)]
    .map((m) => stripTags(decode(m[1] ?? "")).slice(0, 2000))
    .filter((body) => body.length > 8)
    .slice(0, 20);

  const comments = [...html.matchAll(/<!--([\s\S]*?)-->/g)]
    .map((m) => stripTags(decode(m[1] ?? "")).slice(0, 400))
    .filter(Boolean)
    .slice(0, 20);

  const text = stripTags(decode(html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " "))).slice(0, 8000);

  const cookies: Record<string, string[]> = {};
  for (const name of cookieNames) cookies[name] = [""];

  const headers: Record<string, string[]> = {};
  for (const [key, value] of response.headers) (headers[key.toLowerCase()] ??= []).push(value.slice(0, 400));

  return { scriptSrc, styleSrc, meta, scripts, comments, text, cookies, headers };
}

const data = JSON.parse(await readFile(sitesFile, "utf8")) as { sites: SiteEntry[] };
const sites = data.sites.slice(0, limit);
const fixtures: Fixture[] = [];
let ok = 0;

for (const site of sites) {
  try {
    const response = await fetch(site.url, {
      redirect: "follow",
      headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.9" },
      signal: AbortSignal.timeout(25000),
    });
    const html = await response.text();
    const cookieNames = (response.headers.getSetCookie?.() ?? []).map((raw) => raw.split("=")[0]?.trim().toLowerCase()).filter((name): name is string => Boolean(name));
    const collected = collect(html, cookieNames, response);
    const signals: PageSignals = {
      url: response.url,
      meta: collected.meta,
      cookies: collected.cookies,
      headers: collected.headers,
      scriptSrc: collected.scriptSrc,
      styleSrc: collected.styleSrc,
      styleText: [],
      scriptText: [],
      scripts: collected.scripts,
      protocol: "",
      js: {},
      runtime: {},
      dom: {},
      text: collected.text,
      css: [],
      comments: collected.comments,
    };
    const detections = analyze(signals, database).map((d) => ({ name: d.name, version: d.version || "" }));
    fixtures.push({ url: site.url, finalUrl: response.url, category: site.category, status: response.status, capturedAt: new Date().toISOString(), signals, detections });
    ok += 1;
    console.log(`ok   ${site.url}  ${detections.length} detections`);
  } catch (error) {
    console.log(`fail ${site.url}  ${errorText(error)}`);
  }
}

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(
  outFile,
  jsonText({
    note: "Frozen public page signals. Replayed offline by tests/live-regression.test.ts to catch detection regressions. Only network/HTML channels are captured; js/dom/runtime signals are covered by tests/fixtures/pages.json.",
    capturedAt: new Date().toISOString(),
    sites: fixtures,
  }),
  "utf8",
);

console.log(`wrote ${outFile}: ${ok}/${sites.length} sites`);
