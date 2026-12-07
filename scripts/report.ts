// Generates the catalogue and coverage reports from the shipped database.
// In: src/signatures/data/*.json. Out: docs/technology-catalog.md, docs/coverage-report.md,
// docs/fingerprint-stats.md. No network.
// Run: pnpm report (after adding technologies or categories).
//
// The shards are the real authoring format, so they are typed as
// TechnologyDefinition rather than re-validated here (audit-db does that).
import { readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import type { TechnologyDefinition } from "../src/engine/types.ts";
import { isObject, readJson } from "./lib/json.ts";

interface Shard {
  categories?: Record<string, { name?: string; priority?: number }>;
  technologies?: TechnologyDefinition[];
}

const root = join(process.cwd());
const DATA_DIR = join(root, "src", "signatures", "data");
const DOCS = join(root, "docs");

mkdirSync(DOCS, { recursive: true });

const files = readdirSync(DATA_DIR).filter((file) => file.endsWith(".json"));
const technologies: TechnologyDefinition[] = [];
const categories: Record<string, { name?: string; priority?: number }> = {};
const perFile: Record<string, number> = {};
const seen = new Set<string>();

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
type SignalKey = (typeof SIGNAL_KEYS)[number];

/** Signal channel value, kept loose because each channel has its own shape. */
function signal(tech: TechnologyDefinition, key: SignalKey): unknown {
  return tech[key];
}

function countRules(tech: TechnologyDefinition): number {
  let total = 0;
  const add = (value: unknown): void => {
    if (value === undefined) return;
    if (typeof value === "string") total += 1;
    else if (Array.isArray(value)) for (const item of value) add(item);
    else if (isObject(value)) {
      if (typeof value.pattern === "string") total += 1;
      else for (const item of Object.values(value)) add(item);
    }
  };
  for (const key of SIGNAL_KEYS) {
    const value = signal(tech, key);
    if (value === undefined) continue;
    if (key === "dom") {
      for (const entry of Array.isArray(value) ? value : []) {
        if (typeof entry === "string") total += 1;
        else if (isObject(entry)) {
          for (const rules of Object.values(isObject(entry.attributes) ? entry.attributes : {})) add(rules);
          for (const rules of Object.values(isObject(entry.properties) ? entry.properties : {})) add(rules);
          add(entry.text);
        }
      }
    } else add(value);
  }
  return total;
}

function versionCapable(tech: TechnologyDefinition): boolean {
  if (tech.js || tech.runtime) return true;
  for (const key of ["headers", "meta", "scriptSrc", "styleSrc", "scripts", "url"] as const) {
    const value = signal(tech, key);
    const list = value === undefined ? [] : Array.isArray(value) ? value : typeof value === "string" ? [value] : Object.values(value as Record<string, unknown>).flat();
    if (list.some((rule) => isObject(rule) && rule.version !== undefined)) return true;
  }
  return false;
}

for (const file of files) {
  const json = readJson<Shard>(join(DATA_DIR, file));
  perFile[file] = json.technologies?.length ?? 0;
  for (const [id, value] of Object.entries(json.categories ?? {})) categories[id] ??= value;
  for (const tech of json.technologies ?? []) {
    if (seen.has(tech.name)) continue;
    seen.add(tech.name);
    technologies.push(tech);
  }
}

const byCategory: Record<string, TechnologyDefinition[]> = {};
for (const tech of technologies) {
  for (const id of tech.categories ?? []) (byCategory[id] ??= []).push(tech);
}

const groups = Object.entries(byCategory).sort((a, b) => (categories[b[0]]?.priority ?? 0) - (categories[a[0]]?.priority ?? 0) || b[1].length - a[1].length);

// technology-catalog.md
const catalog = [
  "# Technology catalogue",
  "",
  `${technologies.length} technologies across ${Object.keys(byCategory).length} categories.`,
  "",
  "Each entry lists the signals that can prove the technology is present.",
  "",
];

for (const [id, list] of groups) {
  catalog.push(`## ${categories[id]?.name ?? id} (${list.length})`, "");
  catalog.push("| Technology | Signals | Version |");
  catalog.push("| --- | --- | --- |");
  for (const tech of [...list].sort((a, b) => a.name.localeCompare(b.name))) {
    const signals = SIGNAL_KEYS.filter((key) => signal(tech, key)).join(", ");
    catalog.push(`| ${tech.name} | ${signals || "implied only"} | ${versionCapable(tech) ? "yes" : "no"} |`);
  }
  catalog.push("");
}

writeFileSync(join(DOCS, "technology-catalog.md"), `${catalog.join("\n")}\n`, "utf8");

// coverage-report.md
const withVersion = technologies.filter(versionCapable);
const impliedOnly = technologies.filter((tech) => !SIGNAL_KEYS.some((key) => signal(tech, key)));
const signalTotals: Record<string, number> = {};
for (const tech of technologies) {
  for (const key of SIGNAL_KEYS) {
    if (!signal(tech, key)) continue;
    signalTotals[key] = (signalTotals[key] ?? 0) + 1;
  }
}

const coverage = [
  "# Coverage report",
  "",
  "| Metric | Value |",
  "| --- | --- |",
  `| Technologies | ${technologies.length} |`,
  `| Categories | ${Object.keys(byCategory).length} |`,
  `| Sections | ${files.length} |`,
  `| Technologies with a version channel | ${withVersion.length} (${((withVersion.length / technologies.length) * 100).toFixed(1)}%) |`,
  `| Technologies with direct rules | ${technologies.length - impliedOnly.length} |`,
  `| Technologies only reachable through implications | ${impliedOnly.length} |`,
  "",
  "## Technologies per category",
  "",
  "| Category | Technologies |",
  "| --- | --- |",
  ...groups.map(([id, list]) => `| ${categories[id]?.name ?? id} | ${list.length} |`),
  "",
  "## Technologies per signal",
  "",
  "| Signal | Technologies |",
  "| --- | --- |",
  ...Object.entries(signalTotals)
    .sort((a, b) => b[1] - a[1])
    .map(([key, value]) => `| ${key} | ${value} |`),
  "",
  "## Technologies per section",
  "",
  "| Section | Technologies |",
  "| --- | --- |",
  ...Object.entries(perFile).map(([file, count]) => `| ${file} | ${count} |`),
  "",
  "## Implications only",
  "",
  "These have no browser observable fingerprint of their own and are reported only when an implying technology matches.",
  "",
  ...impliedOnly.map((tech) => `- ${tech.name}`),
  "",
];

writeFileSync(join(DOCS, "coverage-report.md"), `${coverage.join("\n")}\n`, "utf8");

// fingerprint-stats.md
const rules = technologies.reduce((sum, tech) => sum + countRules(tech), 0);
const explicitVersion = technologies.filter((tech) => {
  const text = JSON.stringify(tech);
  return /"version"\s*:/.test(text) || text.includes("\\;version:");
}).length;
const withSources = technologies.filter((tech) => Array.isArray(tech.sources) && tech.sources.length > 0).length;
const withEvidence = technologies.filter((tech) => tech.evidence).length;
const verification: Record<string, number> = {};
let samples = 0;
for (const tech of technologies) {
  if (!tech.evidence) continue;
  const kind = tech.evidence.verification;
  verification[kind] = (verification[kind] ?? 0) + 1;
  samples += (tech.evidence.positives?.length ?? 0) + (tech.evidence.negatives?.length ?? 0);
}

const stats = [
  "# Fingerprint statistics",
  "",
  "| Metric | Value |",
  "| --- | --- |",
  `| Technologies | ${technologies.length} |`,
  `| Categories | ${Object.keys(byCategory).length} |`,
  `| Sections | ${files.length} |`,
  `| Signal rules | ${rules} |`,
  `| Technologies with a version channel | ${withVersion.length} (${((withVersion.length / technologies.length) * 100).toFixed(1)}%) |`,
  `| Technologies with an explicit capture rule | ${explicitVersion} |`,
  `| Technologies with source URLs | ${withSources} |`,
  `| Technologies with full evidence metadata | ${withEvidence} |`,
  `| Reviewed against a real page (verification=reviewed) | ${verification.reviewed ?? 0} |`,
  `| Documented only (verification=documented) | ${verification.documented ?? 0} |`,
  `| Observed only (verification=observed) | ${verification.observed ?? 0} |`,
  `| Positive / negative samples recorded | ${samples} |`,
  "",
  "A version channel means the engine can extract a version from a bare global,",
  "runtime value or an explicit capture rule. It does not guarantee a version is",
  "present on every site. Only entries marked `reviewed` have been checked on a",
  "real page; everything else is documented but not yet field-verified.",
  "",
  "## Coverage per category",
  "",
  "| Category | Technologies | With version channel |",
  "| --- | --- | --- |",
  ...groups.map(([id, list]) => {
    const versioned = list.filter(versionCapable).length;
    return `| ${categories[id]?.name ?? id} | ${list.length} | ${versioned} |`;
  }),
  "",
];
writeFileSync(join(DOCS, "fingerprint-stats.md"), `${stats.join("\n")}\n`, "utf8");

console.log(`catalogue: ${technologies.length} technologies, ${rules} rules, coverage: ${withVersion.length} with version channels`);
