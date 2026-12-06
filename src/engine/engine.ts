// Signature engine entry point. Pure: PageSignals in, Detection[] out, no
// browser or network access, so the extension, the tests and the node scripts
// run the same code.
//
// Pipeline: pick candidate technologies by populated channel → match each
// channel → merge per technology (confidence sums, capped at 100) → implies →
// excludes → requires, iterated until stable.
import { getIndex } from "./build";
import type { Index } from "./build";
import { matchDom, matchKeyed, matchValue } from "./matching";
import type { RawDetection } from "./matching";
import { resolveDetections } from "./resolution";
import type { Database, Detection, PageSignals, Technology } from "./types";
import { hasValues } from "./values";

// Every channel PageSignals can carry, and the only keys a rule may match on.
// A new channel has to be added here or analyze() never reads it.
const SIGNAL_TYPES = [
  "url",
  "cookies",
  "headers",
  "meta",
  "scriptSrc",
  "styleSrc",
  "styleText",
  "scriptText",
  "scripts",
  "js",
  "runtime",
  "dom",
  "protocol",
  "text",
  "css",
  "xhr",
  "comments",
  "robots",
] as const;

type SignalType = (typeof SIGNAL_TYPES)[number];

function technologiesByType(index: Index, type: SignalType): Technology[] {
  if (!index.byType[type]) {
    index.byType[type] = index.technologies.filter((technology) => hasValues((technology as unknown as Record<string, unknown>)[type]));
  }

  return index.byType[type];
}

export function analyze(input: PageSignals, database: Database): Detection[] {
  const index = getIndex(database);
  const present = SIGNAL_TYPES.filter((type) => hasValues(input[type]));
  const seen = new Set<string>();
  const technologies: Technology[] = [];

  for (const type of present) {
    for (const technology of technologiesByType(index, type)) {
      if (seen.has(technology.name)) continue;
      seen.add(technology.name);
      technologies.push(technology);
    }
  }

  const detections: RawDetection[] = [];

  for (const technology of technologies) {
    if (present.includes("url") && technology.url.length) {
      matchValue(detections, technology, technology.url, input.url, false, "url");
    }

    if (present.includes("protocol") && technology.protocol.length) {
      matchValue(detections, technology, technology.protocol, input.protocol, false, "protocol");
    }

    if (present.includes("scriptSrc") && input.scriptSrc.length) {
      for (const source of input.scriptSrc) {
        matchValue(detections, technology, technology.scriptSrc, source, false, "scriptSrc");
      }
    }

    if (present.includes("styleSrc") && input.styleSrc.length) {
      for (const source of input.styleSrc) {
        matchValue(detections, technology, technology.styleSrc, source, false, "styleSrc");
      }
    }

    if (present.includes("styleText") && input.styleText.length) {
      for (const text of input.styleText) {
        matchValue(detections, technology, technology.styleText, text, false, "styleText");
      }
    }

    if (present.includes("scriptText") && input.scriptText.length) {
      for (const text of input.scriptText) {
        matchValue(detections, technology, technology.scriptText, text, false, "scriptText");
      }
    }

    if (present.includes("scripts") && input.scripts.length) {
      for (const script of input.scripts) {
        matchValue(detections, technology, technology.scripts, script, false, "scripts");
      }
    }

    if (present.includes("text")) {
      matchValue(detections, technology, technology.text, input.text ?? "", false, "text");
    }
    if (present.includes("css")) {
      for (const rule of input.css ?? []) {
        matchValue(detections, technology, technology.css, rule, false, "css");
      }
    }
    if (present.includes("xhr")) {
      for (const hostname of input.xhr ?? []) {
        matchValue(detections, technology, technology.xhr, hostname, false, "xhr");
      }
    }
    if (present.includes("comments")) {
      for (const comment of input.comments ?? []) {
        matchValue(detections, technology, technology.comments, comment, false, "comments");
      }
    }
    if (present.includes("robots")) {
      matchValue(detections, technology, technology.robots, input.robots ?? "", false, "robots");
    }

    if (present.includes("cookies")) matchKeyed(detections, technology, "cookies", input.cookies);
    if (present.includes("headers")) matchKeyed(detections, technology, "headers", input.headers);
    if (present.includes("meta")) matchKeyed(detections, technology, "meta", input.meta);
    if (present.includes("js")) matchKeyed(detections, technology, "js", input.js);
    if (present.includes("runtime")) matchKeyed(detections, technology, "runtime", input.runtime);
    if (present.includes("dom")) matchDom(detections, technology, input.dom);
  }

  return resolveDetections(detections, index)
    .map(({ technology, version, confidence, evidence, signals }) => ({
      name: technology.name,
      version,
      confidence,
      versionEvidence: evidence.slice(0, 8),
      signals: [...new Set(signals)].slice(0, 8),
      categories: technology.categories
        .map((id) => index.categories[id])
        .filter((category): category is { id: string; name: string; priority: number } => Boolean(category))
        .sort((a, b) => b.priority - a.priority),
    }))
    .sort((a, b) => b.confidence - a.confidence || a.name.localeCompare(b.name));
}

/** All dom selectors required by the database, deduplicated. */
export function collectSelectors(database: Database): string[] {
  const selectors = new Set<string>();

  for (const technology of database.technologies) {
    for (const rule of technology.dom ?? []) {
      selectors.add(typeof rule === "string" ? rule : rule.selector);
    }
  }

  return [...selectors];
}

/** Element properties required by detailed dom rules, deduplicated by selector. */
export function collectDomProperties(database: Database): Record<string, string[]> {
  const result: Record<string, Set<string>> = {};

  for (const technology of database.technologies) {
    for (const rule of technology.dom ?? []) {
      if (typeof rule === "string" || !Object.keys(rule.properties ?? {}).length) continue;

      const selector = rule.selector;
      for (const name of Object.keys(rule.properties ?? {})) {
        (result[selector] ??= new Set()).add(name);
      }
    }
  }

  return Object.fromEntries(Object.entries(result).map(([selector, names]) => [selector, [...names]]));
}

/** All window globals required by the database, deduplicated. */
export function collectChains(database: Database): string[] {
  const chains = new Set<string>();

  for (const technology of database.technologies) {
    for (const chain of Object.keys(technology.js ?? {})) chains.add(chain);
  }

  return [...chains];
}
