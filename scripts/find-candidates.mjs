// Turn real scan signals into a queue of unverified signature candidates.
// In: one PageSignals object or an array (shape: src/engine/types.ts).
// Out: stdout, or --out file. No network, no writes otherwise.
// Run: pnpm candidates <signals.json> [--out queue.json]
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [input, ...rest] = process.argv.slice(2);
if (!input) {
  console.error("Usage: node scripts/find-candidates.mjs <signals.json> [--out queue.json]");
  process.exit(1);
}

const outIndex = rest.indexOf("--out");
const output = outIndex >= 0 ? rest[outIndex + 1] : undefined;

let parsed;
try {
  parsed = JSON.parse(readFileSync(input, "utf8"));
} catch (error) {
  console.error(`Cannot read ${input}: ${error.message}`);
  process.exit(1);
}
const pages = Array.isArray(parsed) ? parsed : [parsed];

function collectPatterns() {
  const dataDir = join(process.cwd(), "src", "signatures", "data");
  const patterns = [];
  const knownKeys = new Set();
  const isNoise = (value) => {
    const stripped = value.replace(/\[[^\]]*\]/g, "").replace(/[\\^$.*+?(){}|]/g, "");
    return !/[A-Za-z]{2}/.test(stripped);
  };
  const push = (value, literal = false) => {
    if (typeof value === "string" && value.length > 4 && (literal || !isNoise(value))) {
      patterns.push({ value, literal });
    } else if (Array.isArray(value)) {
      for (const item of value) push(item, literal);
    } else if (typeof value?.pattern === "string" && value.pattern.length > 4 && !isNoise(value.pattern)) {
      patterns.push({ value: value.pattern, literal });
    }
  };

  for (const file of readdirSync(dataDir).filter((name) => name.endsWith(".json"))) {
    const json = JSON.parse(readFileSync(join(dataDir, file), "utf8"));
    for (const tech of json.technologies ?? []) {
      for (const key of ["js", "runtime", "cookies", "headers", "meta", "scriptSrc", "styleSrc", "styleText", "scriptText", "scripts", "url", "protocol", "dom", "text", "css", "xhr"]) {
        const value = tech[key];
        if (value === undefined) continue;
        if (["js", "runtime", "cookies", "headers", "meta"].includes(key)) {
          for (const [name, rules] of Object.entries(value)) {
            if (name.length > 1) knownKeys.add(name.toLowerCase());
            push(name);
            push(rules);
          }
        } else if (key === "dom") {
          for (const entry of value) {
            if (typeof entry === "string") push(entry, true);
            else {
              push(entry.selector, true);
              for (const rules of Object.values(entry.attributes ?? {})) push(rules);
              for (const rules of Object.values(entry.properties ?? {})) push(rules);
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

const matchers = [];
for (const { value, literal } of patterns) {
  if (literal) {
    matchers.push((candidate) => candidate.toLowerCase().includes(value.toLowerCase()));
    continue;
  }
  try {
    const regex = new RegExp(value, "i");
    matchers.push((candidate) => regex.test(candidate));
  } catch {
    // Malformed patterns are reported by audit-db.
  }
}

const covered = (value) => matchers.some((test) => test(value));

function hostOf(value) {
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

const candidates = new Map();
function add(kind, value) {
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
const suggest = (item) => {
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
