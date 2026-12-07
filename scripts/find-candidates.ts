// Turn real scan signals into a queue of unverified signature candidates.
// In: one PageSignals object or an array (shape: src/engine/types.ts).
// Out: stdout, or --out file. No network, no writes otherwise.
// Run: pnpm candidates <signals.json> [--out queue.json]
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { PageSignals } from "../src/engine/types.ts";
import { asArray, errorText, isObject, readJson } from "./lib/json.ts";

const [input, ...rest] = process.argv.slice(2);
if (!input) {
  console.error("Usage: node scripts/find-candidates.ts <signals.json> [--out queue.json]");
  process.exit(1);
}

const outIndex = rest.indexOf("--out");
const output = outIndex >= 0 ? rest[outIndex + 1] : undefined;

// The signals file comes from the extension, so it is declared as PageSignals
// rather than re-validated field by field; a wrong file fails loudly below.
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(input, "utf8"));
} catch (error) {
  console.error(`Cannot read ${input}: ${errorText(error)}`);
  process.exit(1);
}
const pages: PageSignals[] = (Array.isArray(parsed) ? parsed : [parsed]) as PageSignals[];

/** A rule value worth matching observed signals against. */
interface Pattern {
  value: string;
  /** Literal patterns are selectors or key names, not regexes. */
  literal: boolean;
}

interface QueueItem {
  kind: string;
  value: string;
  pages: number;
}

function collectPatterns(): { patterns: Pattern[]; knownKeys: Set<string> } {
  const dataDir = join(process.cwd(), "src", "signatures", "data");
  const patterns: Pattern[] = [];
  const knownKeys = new Set<string>();
  const isNoise = (value: string): boolean => {
    const stripped = value.replace(/\[[^\]]*\]/g, "").replace(/[\\^$.*+?(){}|]/g, "");
    return !/[A-Za-z]{2}/.test(stripped);
  };
  const push = (value: unknown, literal = false): void => {
    if (typeof value === "string" && value.length > 4 && (literal || !isNoise(value))) {
      patterns.push({ value, literal });
    } else if (Array.isArray(value)) {
      for (const item of value) push(item, literal);
    } else if (isObject(value) && typeof value.pattern === "string" && value.pattern.length > 4 && !isNoise(value.pattern)) {
      patterns.push({ value: value.pattern, literal });
    }
  };

  for (const file of readdirSync(dataDir).filter((name) => name.endsWith(".json"))) {
    const shard = readJson<{ technologies?: Record<string, unknown>[] }>(join(dataDir, file));
    for (const tech of shard.technologies ?? []) {
      for (const key of ["js", "runtime", "cookies", "headers", "meta", "scriptSrc", "styleSrc", "styleText", "scriptText", "scripts", "url", "protocol", "dom", "text", "css", "xhr"]) {
        const value = tech[key];
        if (value === undefined) continue;
        if (["js", "runtime", "cookies", "headers", "meta"].includes(key)) {
          if (!isObject(value)) continue;
          for (const [name, rules] of Object.entries(value)) {
            if (name.length > 1) knownKeys.add(name.toLowerCase());
            push(name);
            push(rules);
          }
        } else if (key === "dom") {
          for (const entry of asArray(value)) {
            if (typeof entry === "string") push(entry, true);
            else if (isObject(entry)) {
              push(entry.selector, true);
              for (const rules of Object.values(isObject(entry.attributes) ? entry.attributes : {})) push(rules);
              for (const rules of Object.values(isObject(entry.properties) ? entry.properties : {})) push(rules);
              push(entry.text);
            }
          }
        } else push(value);
      }
    }
  }
  return { patterns, knownKeys };
}

const { patterns, knownKeys } = collectPatterns();

const matchers: ((candidate: string) => boolean)[] = [];
for (const { value, literal } of patterns) {
  if (literal) {
    const needle = value.toLowerCase();
    matchers.push((candidate) => candidate.toLowerCase().includes(needle));
    continue;
  }
  try {
    const regex = new RegExp(value, "i");
    matchers.push((candidate) => regex.test(candidate));
  } catch {
    // Malformed patterns are reported by audit-db.
  }
}

const covered = (value: string): boolean => matchers.some((test) => test(value));

function hostOf(value: unknown): string {
  if (typeof value !== "string") return "";
  try {
    return new URL(value, "https://example.invalid").hostname.toLowerCase();
  } catch {
    return "";
  }
}

const IGNORED = new Set([
  "localhost",
  "127.0.0.1",
  "example.invalid",
  "www.w3.org",
  "schema.org",
  "fonts.googleapis.com",
  "fonts.gstatic.com",
  "cdnjs.cloudflare.com",
  "cdn.jsdelivr.net",
  "unpkg.com",
  "www.google.com",
  "www.gstatic.com",
  "www.facebook.com",
  "platform.twitter.com",
  "connect.facebook.net",
]);

const candidates = new Map<string, QueueItem>();
function add(kind: string, value: string): void {
  if (!value || IGNORED.has(value.toLowerCase())) return;
  const lower = value.toLowerCase();
  if (knownKeys.has(lower)) return;
  if (kind === "js" && [...knownKeys].some((key) => key.startsWith(`${lower}.`))) return;
  if (covered(value)) return;
  const key = `${kind}:${lower}`;
  const entry = candidates.get(key) ?? { kind, value, pages: 0 };
  entry.pages += 1;
  candidates.set(key, entry);
}

for (const page of pages) {
  add("url", hostOf(page.url));
  for (const key of Object.keys(page.headers ?? {})) add("header", key);
  for (const key of Object.keys(page.cookies ?? {})) add("cookie", key);
  for (const key of Object.keys(page.meta ?? {})) add("meta", key);
  for (const key of Object.keys(page.js ?? {})) add("js", key);
  for (const key of Object.keys(page.runtime ?? {})) add("js", key);
  for (const url of page.scriptSrc ?? []) add("scriptSrc", hostOf(url));
  for (const url of page.styleSrc ?? []) add("scriptSrc", hostOf(url));
  for (const host of page.xhr ?? []) add("xhr", hostOf(host));
}

const queue = [...candidates.values()].sort((a, b) => b.pages - a.pages || a.value.localeCompare(b.value));
const suggest = (item: QueueItem): Record<string, unknown> => {
  const escaped = item.value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").toLowerCase();
  if (item.kind === "js") return { js: { [item.value]: "" } };
  if (["header", "cookie", "meta"].includes(item.kind)) return { [item.kind]: { [item.value]: "" } };
  return { [item.kind]: [escaped] };
};

console.log(`pages           ${pages.length}`);
console.log(`rules compared  ${matchers.length}`);
console.log(`candidates      ${queue.length}`);
for (const item of queue.slice(0, 80)) {
  console.log(`  ${String(item.pages).padStart(3)}x  ${item.kind.padEnd(9)} ${item.value}`);
}

if (output) {
  writeFileSync(
    output,
    JSON.stringify(
      queue.map((item) => ({ ...item, suggestion: suggest(item), sources: [] })),
      null,
      2,
    ),
  );
  console.log(`written         ${output}`);
}
if (!queue.length) console.log("No uncovered signals: every observed host, global and header is already explained.");
