// Evidence and quality gate for newly contributed signatures.
// Reads src/signatures/data, prints per-entry findings, writes nothing. Only entries that
// carry `sources` are rejected; legacy ones get a note.
// Run: pnpm audit (second half).
// Legacy entries without `sources` are reported but not rejected; any entry
// that carries sources is held to the contribution standard.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { asArray, isObject, isString } from "./lib/json.ts";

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
] as const;

/** A technology as authored in JSON, before validation. */
type RawTechnology = Record<string, unknown>;

/** One pattern value plus whether it is a signal *key* rather than a rule. */
interface Candidate {
  value: string;
  key: boolean;
}

const technologies: { file: string; tech: RawTechnology }[] = [];
for (const file of readdirSync(DATA_DIR).filter((name) => name.endsWith(".json"))) {
  const json: unknown = JSON.parse(readFileSync(join(DATA_DIR, file), "utf8"));
  const shard = isObject(json) ? json : {};
  for (const tech of asArray(shard.technologies)) {
    if (isObject(tech)) technologies.push({ file, tech });
  }
}

function patternsOf(tech: RawTechnology): Candidate[] {
  const out: { value: unknown; key: boolean }[] = [];
  const push = (value: unknown, key = false): void => {
    if (typeof value === "string") out.push({ value, key });
    else if (Array.isArray(value)) for (const item of value) push(item, key);
    else if (isObject(value) && value.pattern) out.push({ value: value.pattern, key });
  };

  for (const signal of SIGNAL_KEYS) {
    const value = tech[signal];
    if (value === undefined) continue;
    if (signal === "js" || signal === "runtime" || signal === "cookies" || signal === "headers" || signal === "meta") {
      if (!isObject(value)) continue;
      for (const [name, rules] of Object.entries(value)) {
        out.push({ value: name, key: true });
        push(rules);
      }
    } else if (signal === "dom") {
      for (const raw of asArray(value)) {
        if (typeof raw === "string") out.push({ value: raw, key: false });
        else {
          const entry = isObject(raw) ? raw : {};
          out.push({ value: entry.selector, key: false });
          for (const rules of Object.values(isObject(entry.attributes) ? entry.attributes : {})) push(rules);
          for (const rules of Object.values(isObject(entry.properties) ? entry.properties : {})) push(rules);
          push(entry.text);
        }
      }
    } else push(value);
  }
  return out.filter((item): item is Candidate => isString(item.value) && item.value.trim().length > 0);
}

function specificEnough(entry: Candidate): boolean {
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
const seen = new Map<string, Set<string>>();
for (const { tech } of technologies) {
  const name = String(tech.name);
  for (const entry of new Set(
    patternsOf(tech)
      .filter((item) => !item.key)
      .map((item) => item.value),
  )) {
    const key = entry.toLowerCase();
    let owners = seen.get(key);
    if (!owners) {
      owners = new Set();
      seen.set(key, owners);
    }
    owners.add(name);
  }
}

const errors: string[] = [];
const notes: string[] = [];
let sourced = 0;

for (const { file, tech } of technologies) {
  if (tech.sources === undefined) continue;
  sourced += 1;
  const name = String(tech.name);
  const where = `${file}:${name}`;

  if (!Array.isArray(tech.sources) || tech.sources.length < 2) {
    errors.push(`${where}: needs at least two source URLs`);
  }

  const patterns = patternsOf(tech);
  const gated = Boolean(asArray(tech.requires).length || asArray(tech.requiresCategory).length);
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
      const others = [...owners].filter((owner) => owner !== name);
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
