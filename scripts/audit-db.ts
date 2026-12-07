// Static audit for the signature database: schema shape, regex health,
// duplicate names, dangling references and coverage stats.
// Reads src/signatures/data only, prints to stdout, writes nothing; exit code 1 on issues.
// Run: pnpm audit (first half; check-signatures.ts runs after it).
//
// Everything below is validation, so the JSON is typed as `unknown` and narrowed
// field by field: a validator that trusts its input would not validate anything.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { asArray, errorText, isObject, isString } from "./lib/json.ts";

const DATA_DIR = join(process.cwd(), "src", "signatures", "data");
const SIGNALS = [
  "js",
  "runtime",
  "cookies",
  "headers",
  "meta",
  "scriptSrc",
  "styleText",
  "scriptText",
  "styleSrc",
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
const KEYS = new Set<string>(["name", "categories", "sources", "evidence", ...SIGNALS, "implies", "excludes", "requires", "requiresCategory"]);

/** A technology as read from a shard, before anything is validated. */
type RawTechnology = Record<string, unknown>;

/** Rule counters shared by every `checkRule` call. */
interface RuleBucket {
  total: number;
  versioned: number;
}

interface RawCategory {
  name?: unknown;
  priority?: unknown;
  file: string;
}

const files = readdirSync(DATA_DIR).filter((file) => file.endsWith(".json"));
const sections: { file: string; tech: RawTechnology }[] = [];
const problems: string[] = [];
const categories: Record<string, RawCategory> = {};
const names = new Map<string, string>();

function bound(source: string): string {
  return source.replace(/\//g, "\\/").replace(/\\\+/g, "__p__").replace(/\+/g, "{1,250}").replace(/\*/g, "{0,250}").replace(/__p__/g, "\\+");
}

function groupCount(source: string): number {
  const regex = new RegExp(`${source}|`);
  return (regex.exec("")?.length ?? 1) - 1;
}

for (const file of files) {
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(join(DATA_DIR, file), "utf8"));
  } catch (error) {
    problems.push(`${file}: invalid JSON (${errorText(error)})`);
    continue;
  }
  if (!isObject(json)) {
    problems.push(`${file}: shard is not an object`);
    continue;
  }

  const rawCategories = isObject(json.categories) ? json.categories : {};
  for (const [id, category] of Object.entries(rawCategories)) {
    const entry = isObject(category) ? category : {};
    if (!entry.name) problems.push(`${file}: category "${id}" has no name`);
    categories[id] ??= { ...entry, file };
  }

  for (const tech of asArray(json.technologies)) {
    if (!isObject(tech)) {
      problems.push(`${file}: technology is not an object`);
      continue;
    }
    sections.push({ file, tech });
  }
}

function checkRule(where: string, rule: unknown, bucket: RuleBucket): void {
  const objects = typeof rule === "string" ? [{ pattern: rule }] : Array.isArray(rule) ? rule : [rule];

  for (const object of objects) {
    if (typeof object === "string") {
      bucket.total += 1;
      continue;
    }
    const entry = isObject(object) ? object : {};

    if (typeof entry.pattern !== "string") {
      problems.push(`${where}: rule without pattern`);
      continue;
    }

    bucket.total += 1;
    if (entry.version !== undefined) bucket.versioned += 1;

    let source: string;
    try {
      source = bound(entry.pattern);
      new RegExp(source, "i");
    } catch (error) {
      problems.push(`${where}: bad regex /${entry.pattern}/ (${errorText(error)})`);
      continue;
    }

    if (entry.version !== undefined) {
      const count = groupCount(source);
      if (typeof entry.version !== "number" || !Number.isInteger(entry.version) || entry.version < 1 || entry.version > count) {
        problems.push(`${where}: version group ${String(entry.version)} but pattern has ${count} capture group(s)`);
      }
    }

    if (entry.confidence !== undefined && (typeof entry.confidence !== "number" || entry.confidence < 0 || entry.confidence > 100)) {
      problems.push(`${where}: confidence ${String(entry.confidence)} out of range`);
    }
  }
}

const rules: RuleBucket = { total: 0, versioned: 0 };
const versionable = new Set<string>();
const evidence = { covered: 0, total: 0, links: 0, metadata: 0, reviewed: 0, samples: 0 };

for (const { file, tech } of sections) {
  const where = `${file}:${String(tech.name)}`;
  const name = tech.name;

  if (!isString(name) || !name) {
    problems.push(`${file}: technology without name`);
    continue;
  }

  if (names.has(name)) {
    problems.push(`${where}: duplicate name (also in ${names.get(name)})`);
  } else {
    names.set(name, file);
  }

  const techCategories = tech.categories;
  if (!Array.isArray(techCategories) || techCategories.length === 0) {
    problems.push(`${where}: missing categories`);
  } else {
    for (const id of techCategories) {
      if (!isString(id) || !categories[id]) problems.push(`${where}: unknown category "${String(id)}"`);
    }
  }

  if (tech.sources !== undefined) {
    evidence.total += 1;
    if (!Array.isArray(tech.sources)) {
      problems.push(`${where}: sources must be an array of URLs`);
    } else if (!tech.sources.length) {
      problems.push(`${where}: sources is empty`);
    } else {
      evidence.covered += 1;
      evidence.links += tech.sources.length;
      for (const source of tech.sources) {
        if (!isString(source)) {
          problems.push(`${where}: source is not a string`);
          continue;
        }
        try {
          const url = new URL(source);
          if (url.protocol !== "http:" && url.protocol !== "https:") {
            problems.push(`${where}: source "${source}" is not http(s)`);
          }
        } catch {
          problems.push(`${where}: invalid source URL "${source}"`);
        }
      }
    }
  }

  if (tech.evidence !== undefined) {
    const entry = tech.evidence;
    evidence.metadata += 1;

    if (!isObject(entry)) {
      problems.push(`${where}: evidence must be an object`);
    } else {
      for (const field of ["author", "created", "license"]) {
        if (!entry[field] || typeof entry[field] !== "string") {
          problems.push(`${where}: evidence.${field} is missing`);
        }
      }
      if (!["documented", "observed", "reviewed"].includes(String(entry.verification))) {
        problems.push(`${where}: evidence.verification is invalid`);
      }
      if (entry.verification === "reviewed") evidence.reviewed += 1;
      for (const field of ["positives", "negatives"]) {
        if (entry[field] === undefined) continue;
        if (!Array.isArray(entry[field])) problems.push(`${where}: evidence.${field} must be an array`);
        else evidence.samples += entry[field].length;
      }
    }
  }

  for (const key of Object.keys(tech)) {
    if (!KEYS.has(key)) problems.push(`${where}: unknown key "${key}"`);
  }

  const before = rules.versioned;

  for (const key of SIGNALS) {
    const value = tech[key];
    if (value === undefined) continue;

    if (key === "dom") {
      if (!Array.isArray(value)) problems.push(`${where}: dom must be an array`);
      else
        for (const entry of value) {
          if (typeof entry === "string") {
            if (!entry.trim()) problems.push(`${where}: empty dom selector`);
            rules.total += 1;
            continue;
          }
          const dom = isObject(entry) ? entry : {};
          if (!dom.selector) problems.push(`${where}: dom rule without selector`);
          if (dom.text !== undefined) checkRule(`${where}:dom[text]`, dom.text, rules);
          const attributes = isObject(dom.attributes) ? dom.attributes : {};
          for (const [attribute, attributeRules] of Object.entries(attributes)) {
            checkRule(`${where}:dom[${attribute}]`, attributeRules, rules);
          }
        }
      continue;
    }

    if (key === "js" || key === "runtime" || key === "cookies" || key === "headers" || key === "meta") {
      if (!isObject(value)) {
        problems.push(`${where}: ${key} must be an object`);
        continue;
      }
      for (const [item, itemRules] of Object.entries(value)) {
        if (!item) problems.push(`${where}: ${key} has an empty key`);
        checkRule(`${where}:${key}[${item}]`, itemRules, rules);
      }
      continue;
    }

    checkRule(`${where}:${key}`, value, rules);
  }

  if (rules.versioned > before) versionable.add(name);

  for (const key of ["implies", "excludes", "requires"] as const) {
    const targets = tech[key] ?? [];
    for (const target of Array.isArray(targets) ? targets : [targets]) {
      const targetName = typeof target === "string" ? target : isObject(target) && isString(target.name) ? target.name : "";
      if (!names.has(targetName) && tech.name) {
        // reported after the full pass so later files can satisfy the reference
        problems.push(`__pending__${where}: ${key} "${targetName}" is not defined`);
      }
    }
  }

  for (const id of asArray(tech.requiresCategory)) {
    if (!isString(id) || !categories[id]) {
      problems.push(`__pending__${where}: requiresCategory "${String(id)}" is not defined`);
    }
  }
}

const unresolved = problems.filter((line) => line.startsWith("__pending__"));
const real = problems.filter((line) => !line.startsWith("__pending__"));
const dangling = unresolved.filter((line) => {
  const target = line.slice(line.indexOf('"') + 1, line.lastIndexOf('"'));
  return !names.has(target);
});

const all = [...real, ...dangling.map((line) => line.replace("__pending__", ""))];

const byCategory: Record<string, number> = {};
for (const { tech } of sections) {
  for (const id of asArray(tech.categories)) {
    if (isString(id)) byCategory[id] = (byCategory[id] ?? 0) + 1;
  }
}

console.log(`files           ${files.length}`);
console.log(`technologies    ${sections.length}`);
console.log(`categories      ${Object.keys(categories).length} (${Object.keys(byCategory).length} used)`);
console.log(`rules           ${rules.total} (${rules.versioned} with version capture)`);
console.log(`versionable     ${versionable.size}`);
console.log(`with sources    ${evidence.covered}/${sections.length} (${evidence.links} links)`);
console.log(`with evidence   ${evidence.metadata}/${sections.length} (${evidence.reviewed} reviewed, ${evidence.samples} samples)`);
console.log(`issues          ${all.length}`);

for (const line of all.slice(0, 60)) console.log(`  - ${line}`);

const emptyCategories = Object.keys(categories).filter((id) => !byCategory[id]);
if (emptyCategories.length) console.log(`unused categories ${emptyCategories.join(", ")}`);

process.exitCode = all.length ? 1 : 0;
