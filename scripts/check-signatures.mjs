// Evidence and quality gate for newly contributed signatures.
// Reads src/signatures/data, prints per-entry findings, writes nothing. Only entries that
// carry `sources` are rejected; legacy ones get a note.
// Run: pnpm audit (second half).
// Legacy entries without `sources` are reported but not rejected; any entry
// that carries sources is held to the contribution standard.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DATA_DIR = join(process.cwd(), "src", "signatures", "data");
const SIGNAL_KEYS = [
  "js",
  "runtime",
  "cookies",
  "headers",
  "meta",
  "scriptSrc",
  "styleSrc",
  "styleText",
  "scriptText",
  "scripts",
  "url",
  "protocol",
  "dom",
  "text",
  "css",
  "xhr",
  "comments",
  "robots",
];

const technologies = [];
for (const file of readdirSync(DATA_DIR).filter((name) => name.endsWith(".json"))) {
  const json = JSON.parse(readFileSync(join(DATA_DIR, file), "utf8"));
  for (const tech of json.technologies ?? []) technologies.push({ file, tech });
}

function patternsOf(tech) {
  const out = [];
  const push = (value, key = false) => {
    if (typeof value === "string") out.push({ value, key });
    else if (Array.isArray(value)) for (const item of value) push(item, key);
    else if (value?.pattern) out.push({ value: value.pattern, key });
  };

  for (const signal of SIGNAL_KEYS) {
    const value = tech[signal];
    if (value === undefined) continue;
    if (["js", "runtime", "cookies", "headers", "meta"].includes(signal)) {
      for (const [name, rules] of Object.entries(value)) {
        out.push({ value: name, key: true });
        push(rules);
      }
    } else if (signal === "dom") {
      for (const entry of value) {
        if (typeof entry === "string") out.push({ value: entry, key: false });
        else {
          out.push({ value: entry.selector, key: false });
          for (const rules of Object.values(entry.attributes ?? {})) push(rules);
          for (const rules of Object.values(entry.properties ?? {})) push(rules);
          push(entry.text);
        }
      }
    } else push(value);
  }
  return out.filter((entry) => typeof entry.value === "string" && entry.value.trim());
}

function specificEnough(entry) {
  const pattern = entry.value;
  const core = pattern
    .replace(/\\;[^;]*$/, "")
    .replace(/[\\^$*+?()[\]{}|]/g, "")
    .replace(/\s+/g, "");
  if (core.length < 8) return false;
  if (/[a-z]{3}/i.test(core) && core.length >= 10) return true;
  if (core.includes(".") && core.length >= 10) return true;
  return /\d{4,}/.test(core);
}

// Generic key names (generator, server, js globals) are shared by design;
// only concrete pattern values count as a conflicting signature.
const seen = new Map();
for (const { tech } of technologies) {
  for (const entry of new Set(
    patternsOf(tech)
      .filter((item) => !item.key)
      .map((item) => item.value),
  )) {
    const key = entry.toLowerCase();
    if (!seen.has(key)) seen.set(key, new Set());
    seen.get(key).add(tech.name);
  }
}

const errors = [];
const notes = [];
let sourced = 0;

for (const { file, tech } of technologies) {
  if (tech.sources === undefined) continue;
  sourced += 1;
  const where = `${file}:${tech.name}`;

  if (!Array.isArray(tech.sources) || tech.sources.length < 2) {
    errors.push(`${where}: needs at least two source URLs`);
  }

  const patterns = patternsOf(tech);
  const gated = Boolean(tech.requires?.length || tech.requiresCategory?.length);
  const hasStrong = patterns.some(specificEnough);
  // A technology with no patterns of its own is an implication target, for
  // example "Amazon Web Services" reached through CloudFront. It does not
  // need a strong pattern; its evidence is the source that implies it.
  const impliedOnly = patterns.length === 0;
  if (!impliedOnly && !gated && !hasStrong) {
    errors.push(`${where}: every pattern is generic; add a vendor-specific token or requires gate`);
  }
  for (const entry of patterns) {
    if (entry.key) continue;
    const owners = seen.get(entry.value.toLowerCase());
    if (owners && owners.size > 1) {
      const others = [...owners].filter((name) => name !== tech.name);
      errors.push(`${where}: pattern "${entry.value}" is shared with ${others.join(", ")}`);
    }
  }
}

let duplicates = 0;
for (const owners of seen.values()) if (owners.size > 1) duplicates += 1;

console.log(`technologies    ${technologies.length}`);
console.log(`with sources    ${sourced}`);
console.log(`shared patterns ${duplicates} (whole database)`);
console.log(`new-rule issues ${errors.length}`);
for (const line of errors.slice(0, 40)) console.log(`  - ${line}`);
if (!sourced) notes.push("No entry carries sources yet; add sources to each new contribution.");
for (const line of notes) console.log(`  ! ${line}`);

process.exitCode = errors.length ? 1 : 0;
