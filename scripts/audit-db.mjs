// Static audit for the signature database: schema shape, regex health,
// duplicate names, dangling references and coverage stats.
// Reads src/signatures/data only, prints to stdout, writes nothing; exit code 1 on issues.
// Run: pnpm audit (first half; check-signatures.mjs runs after it).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DATA_DIR = join(process.cwd(), "src", "signatures", "data");
const SIGNALS = new Set([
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
]);
const KEYS = new Set(["name", "categories", "sources", "evidence", ...SIGNALS, "implies", "excludes", "requires", "requiresCategory"]);

const files = readdirSync(DATA_DIR).filter((file) => file.endsWith(".json"));
const sections = [];
const problems = [];
const categories = {};
const names = new Map();

function bound(source) {
  return source.replace(/\//g, "\\/").replace(/\\\+/g, "__p__").replace(/\+/g, "{1,250}").replace(/\*/g, "{0,250}").replace(/__p__/g, "\\+");
}

function groupCount(source) {
  const regex = new RegExp(`${source}|`);
  return regex.exec("").length - 1;
}

for (const file of files) {
  let json;
  try {
    json = JSON.parse(readFileSync(join(DATA_DIR, file), "utf8"));
  } catch (error) {
    problems.push(`${file}: invalid JSON (${error.message})`);
    continue;
  }

  for (const [id, category] of Object.entries(json.categories ?? {})) {
    if (!category?.name) problems.push(`${file}: category "${id}" has no name`);
    categories[id] ??= { ...category, file };
  }

  for (const tech of json.technologies ?? []) {
    sections.push({ file, tech });
  }
}

function checkRule(where, rule, bucket) {
  const objects = typeof rule === "string" ? [{ pattern: rule }] : Array.isArray(rule) ? rule : [rule];

  for (const object of objects) {
    if (typeof object === "string") {
      bucket.total += 1;
      continue;
    }

    if (typeof object?.pattern !== "string") {
      problems.push(`${where}: rule without pattern`);
      continue;
    }

    bucket.total += 1;
    if (object.version !== undefined) bucket.versioned += 1;

    let source;
    try {
      source = bound(object.pattern);
      new RegExp(source, "i");
    } catch (error) {
      problems.push(`${where}: bad regex /${object.pattern}/ (${error.message})`);
      continue;
    }

    if (object.version !== undefined) {
      const count = groupCount(source);
      if (!Number.isInteger(object.version) || object.version < 1 || object.version > count) {
        problems.push(`${where}: version group ${object.version} but pattern has ${count} capture group(s)`);
      }
    }

    if (object.confidence !== undefined && (object.confidence < 0 || object.confidence > 100)) {
      problems.push(`${where}: confidence ${object.confidence} out of range`);
    }
  }
}

const rules = { total: 0, versioned: 0 };
const versionable = new Set();
const evidence = { covered: 0, total: 0, links: 0, metadata: 0, reviewed: 0, samples: 0 };

for (const { file, tech } of sections) {
  const where = `${file}:${tech.name}`;

  if (!tech.name || typeof tech.name !== "string") {
    problems.push(`${file}: technology without name`);
    continue;
  }

  if (names.has(tech.name)) {
    problems.push(`${where}: duplicate name (also in ${names.get(tech.name)})`);
  } else {
    names.set(tech.name, file);
  }

  if (!Array.isArray(tech.categories) || tech.categories.length === 0) {
    problems.push(`${where}: missing categories`);
  } else {
    for (const id of tech.categories) {
      if (!categories[id]) problems.push(`${where}: unknown category "${id}"`);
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

    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      problems.push(`${where}: evidence must be an object`);
    } else {
      for (const field of ["author", "created", "license"]) {
        if (!entry[field] || typeof entry[field] !== "string") {
          problems.push(`${where}: evidence.${field} is missing`);
        }
      }
      if (!["documented", "observed", "reviewed"].includes(entry.verification)) {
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
          if (!entry?.selector) problems.push(`${where}: dom rule without selector`);
          if (entry?.text !== undefined) checkRule(`${where}:dom[text]`, entry.text, rules);
          for (const [attribute, attributeRules] of Object.entries(entry?.attributes ?? {})) {
            checkRule(`${where}:dom[${attribute}]`, attributeRules, rules);
          }
        }
      continue;
    }

    if (key === "js" || key === "runtime" || key === "cookies" || key === "headers" || key === "meta") {
      if (!value || typeof value !== "object" || Array.isArray(value)) {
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

  if (rules.versioned > before) versionable.add(tech.name);

  for (const key of ["implies", "excludes", "requires"]) {
    const targets = tech[key] ?? [];
    for (const target of Array.isArray(targets) ? targets : [targets]) {
      const name = typeof target === "string" ? target : target?.name;
      if (!names.has(name) && tech.name) {
        // reported after the full pass so later files can satisfy the reference
        problems.push(`__pending__${where}: ${key} "${name}" is not defined`);
      }
    }
  }

  for (const id of tech.requiresCategory ?? []) {
    if (!categories[id]) {
      problems.push(`__pending__${where}: requiresCategory "${id}" is not defined`);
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

const byCategory = {};
for (const { tech } of sections) {
  for (const id of tech.categories ?? []) byCategory[id] = (byCategory[id] ?? 0) + 1;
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
