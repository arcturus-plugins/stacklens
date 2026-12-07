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
import { hostOf, isOwnHost, siteAssetHosts } from "./origins";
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

  // Ownership: which hosts belong to the site being visited. A technology seen
  // only in somebody else's file is reported as embedded instead of as the
  // page's own stack (an Angular app that loads a React widget, for example).
  //
  // Resolved once per distinct value, before the technology loop: doing it inline
  // meant one `new URL` per technology per signal value, which cost 140 ms on a
  // typical page and 600 ms on a script-URL-heavy one.
  const pageHost = hostOf(input.url, input.url);
  const assets = siteAssetHosts([...input.scriptSrc, ...input.styleSrc], input.url);
  // Two maps, not one: a URL and a host can be the same string (a relative
  // `cdn.other.com/x.js` next to an XHR to `cdn.other.com`), and a shared key
  // space would let the URL's answer decide the host's.
  const hostOrigins = new Map<string, string | null>();
  const valueOrigins = new Map<string, string | null>();

  const rawOrigin = (host: string): string | null => {
    if (!host) return null;

    const cached = hostOrigins.get(host);
    if (cached !== undefined) return cached;

    const origin = isOwnHost(host, pageHost, assets) ? null : host;
    hostOrigins.set(host, origin);
    return origin;
  };

  const originOf = (value: string): string | null => {
    if (!value) return null;

    const cached = valueOrigins.get(value);
    if (cached !== undefined) return cached;

    // A relative path is same-origin by definition and parses to the page's own
    // host, so its result is kept against the raw value in its own map.
    const origin = rawOrigin(hostOf(value, input.url));
    valueOrigins.set(value, origin);
    return origin;
  };

  const scriptSrcOrigins = input.scriptSrc.map(originOf);
  const styleSrcOrigins = input.styleSrc.map(originOf);
  const scriptBodyOrigins = input.scripts.map((_, position) => rawOrigin(input.scriptOrigins?.[position] ?? ""));
  const xhrOrigins = (input.xhr ?? []).map(rawOrigin);

  for (const technology of technologies) {
    if (present.includes("url") && technology.url.length) {
      matchValue(detections, technology, technology.url, input.url, false, "url");
    }

    if (present.includes("protocol") && technology.protocol.length) {
      matchValue(detections, technology, technology.protocol, input.protocol, false, "protocol");
    }

    if (present.includes("scriptSrc") && input.scriptSrc.length && technology.scriptSrc.length) {
      for (let position = 0; position < input.scriptSrc.length; position += 1) {
        matchValue(detections, technology, technology.scriptSrc, input.scriptSrc[position] ?? "", false, "scriptSrc", scriptSrcOrigins[position] ?? null);
      }
    }

    if (present.includes("styleSrc") && input.styleSrc.length && technology.styleSrc.length) {
      for (let position = 0; position < input.styleSrc.length; position += 1) {
        matchValue(detections, technology, technology.styleSrc, input.styleSrc[position] ?? "", false, "styleSrc", styleSrcOrigins[position] ?? null);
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

    if (present.includes("scripts") && input.scripts.length && technology.scripts.length) {
      for (let position = 0; position < input.scripts.length; position += 1) {
        matchValue(detections, technology, technology.scripts, input.scripts[position] ?? "", false, "scripts", scriptBodyOrigins[position] ?? null);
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
    if (present.includes("xhr") && technology.xhr.length) {
      const hosts = input.xhr ?? [];
      for (let position = 0; position < hosts.length; position += 1) {
        matchValue(detections, technology, technology.xhr, hosts[position] ?? "", false, "xhr", xhrOrigins[position] ?? null);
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
    .map(({ technology, version, confidence, evidence, signals, origins }) => {
      // Embedded means: nothing on this page itself proves the technology, every
      // clue came from another site's file.
      const hosts = [...new Set(origins.filter((origin): origin is string => Boolean(origin)))];
      const embedded = origins.length > 0 && !origins.includes(null) && hosts.length > 0;

      return {
        name: technology.name,
        version,
        confidence,
        versionEvidence: evidence.slice(0, 8),
        signals: [...new Set(signals)].slice(0, 8),
        origins: hosts,
        embedded,
        categories: technology.categories
          .map((id) => index.categories[id])
          .filter((category): category is { id: string; name: string; priority: number } => Boolean(category))
          .sort((a, b) => b.priority - a.priority),
      };
    })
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
  return collectDomKeys(database, "properties");
}

/** Element attributes read by detailed dom rules, deduplicated by selector. */
export function collectDomAttributes(database: Database): Record<string, string[]> {
  return collectDomKeys(database, "attributes");
}

/** Selectors whose element text any dom rule reads. Usually empty. */
export function collectDomText(database: Database): string[] {
  const selectors = new Set<string>();

  for (const technology of database.technologies) {
    for (const rule of technology.dom ?? []) {
      if (typeof rule === "string") continue;

      const text = rule.text;
      if (!text || (Array.isArray(text) && !text.length)) continue;

      selectors.add(rule.selector);
    }
  }

  return [...selectors];
}

function collectDomKeys(database: Database, kind: "attributes" | "properties"): Record<string, string[]> {
  const result: Record<string, Set<string>> = {};

  for (const technology of database.technologies) {
    for (const rule of technology.dom ?? []) {
      if (typeof rule === "string") continue;

      const names = Object.keys(rule[kind] ?? {});
      if (!names.length) continue;

      for (const name of names) {
        (result[rule.selector] ??= new Set()).add(name);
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
