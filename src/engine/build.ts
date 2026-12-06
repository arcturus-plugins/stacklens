// Compiling the raw database into the runtime index. This is the only place
// that reads TechnologyDefinition and turns rules into Patterns.
import { parseRule } from "./patterns";
import { toArray } from "./values";
import type { Database, DomRule, NormalizedRequirement, Pattern, RawDomRule, RequirementList, RuleList, RuleMap, Technology, TechnologyDefinition } from "./types";

function normalizeRequirement(value: RequirementList | undefined): NormalizedRequirement[] {
  if (value === undefined) return [];
  return (Array.isArray(value) ? value : [value]).map((entry) => (typeof entry === "string" ? { name: entry } : entry));
}

function transformMap(rules: RuleMap | undefined, caseSensitive = false): Record<string, Pattern[]> {
  const result: Record<string, Pattern[]> = {};
  if (!rules) return result;

  for (const [key, list] of Object.entries(rules)) {
    result[caseSensitive ? key : key.toLowerCase()] = toArray(list).map((rule) => parseRule(rule));
  }

  return result;
}

function transformList(rules: RuleList | undefined): Pattern[] {
  if (rules === undefined || rules === null) return [];
  return toArray(rules).map((rule) => parseRule(rule));
}

function buildDomRules(raw: (string | RawDomRule)[] | undefined): DomRule[] {
  if (!raw?.length) return [];

  return raw.map((entry) => {
    if (typeof entry === "string") {
      return { selector: entry, exists: true, text: [], attributes: {}, properties: {} };
    }

    const attributes: Record<string, Pattern[]> = {};
    const properties: Record<string, Pattern[]> = {};

    for (const [name, rules] of Object.entries(entry.attributes ?? {})) {
      attributes[name.toLowerCase()] = toArray(rules).map((rule) => parseRule(rule));
    }

    for (const [name, rules] of Object.entries(entry.properties ?? {})) {
      properties[name] = toArray(rules).map((rule) => parseRule(rule));
    }

    return {
      selector: entry.selector,
      exists: !!entry.exists,
      text: entry.text === undefined ? [] : toArray(entry.text).map((rule) => parseRule(rule)),
      attributes,
      properties,
    };
  });
}

function buildTechnology(definition: TechnologyDefinition): Technology {
  return {
    name: definition.name,
    categories: definition.categories ?? [],
    js: transformMap(definition.js, true),
    runtime: transformMap(definition.runtime, true),
    cookies: transformMap(definition.cookies),
    headers: transformMap(definition.headers),
    meta: transformMap(definition.meta),
    scriptSrc: transformList(definition.scriptSrc),
    styleSrc: transformList(definition.styleSrc),
    styleText: transformList(definition.styleText),
    scriptText: transformList(definition.scriptText),
    scripts: transformList(definition.scripts),
    url: transformList(definition.url),
    protocol: transformList(definition.protocol),
    dom: buildDomRules(definition.dom),
    text: transformList(definition.text),
    css: transformList(definition.css),
    xhr: transformList(definition.xhr),
    comments: transformList(definition.comments),
    robots: transformList(definition.robots),
    requires: normalizeRequirement(definition.requires),
    requiresCategory: definition.requiresCategory ?? [],
    implies: definition.implies ?? [],
    excludes: definition.excludes ?? [],
  };
}

export interface Index {
  categories: Record<string, { id: string; name: string; priority: number }>;
  technologies: Technology[];
  byName: Map<string, Technology>;
  byType: Record<string, Technology[]>;
}

let cached: { database: Database; index: Index } | null = null;

/** Compile a database once and reuse it for every later scan of the same object. */
export function getIndex(database: Database): Index {
  if (cached && cached.database === database) return cached.index;

  const categories: Index["categories"] = {};
  for (const [id, category] of Object.entries(database.categories)) {
    categories[id] = {
      id,
      name: category.name,
      priority: category.priority ?? 0,
    };
  }

  const technologies = database.technologies.map(buildTechnology);
  const byName = new Map(technologies.map((technology) => [technology.name, technology]));

  const index: Index = { categories, technologies, byName, byType: {} };
  cached = { database, index };

  return index;
}
