// Channel matching: one function per signal shape (free text, keyed maps, dom
// nodes). Produces raw detections; nothing is merged or filtered here.
import { normalizeVersion, resolveVersion } from "./patterns";
import { toArray } from "./values";
import type { PageSignals, Pattern, Technology, VersionEvidence } from "./types";

export interface RawDetection {
  technology: Technology;
  version: string;
  confidence: number;
  versionConfidence: number;
  evidence: VersionEvidence[];
  signals: string[];
  /** Hosts behind the evidence; null means the page's own document. */
  origins: (string | null)[];
}

export function matchValue(detections: RawDetection[], technology: Technology, patterns: Pattern[], value: string, valueAsVersion = false, source = "", origin: string | null = null) {
  let lowered: string | null = null;

  for (const pattern of patterns) {
    if (pattern.literal !== undefined) {
      // An empty literal simply asserts that the signal exists.
      if (pattern.literal && !(lowered ??= value.toLowerCase()).includes(pattern.literal)) continue;

      const version = valueAsVersion ? normalizeVersion(value) : "";
      detections.push({
        technology,
        version,
        confidence: pattern.confidence,
        versionConfidence: version ? pattern.confidence : 0,
        evidence: version ? [{ source, version, confidence: pattern.confidence }] : [],
        signals: source ? [source] : [],
        origins: [origin],
      });
      continue;
    }

    if (!pattern.regex) continue;

    const match = pattern.regex.exec(value);
    if (!match) continue;

    const version = pattern.version === undefined && !pattern.versionTemplate && valueAsVersion ? normalizeVersion(value) : resolveVersion(pattern, value, match);

    detections.push({
      technology,
      version,
      confidence: pattern.confidence,
      versionConfidence: version ? pattern.confidence : 0,
      evidence: version ? [{ source, version, confidence: pattern.confidence }] : [],
      signals: source ? [source] : [],
      origins: [origin],
    });
  }
}

export function matchKeyed(detections: RawDetection[], technology: Technology, type: "cookies" | "headers" | "meta" | "js" | "runtime", items: Record<string, unknown>) {
  for (const key of Object.keys(technology[type])) {
    const values = items[key];
    if (values === undefined) continue;

    for (const value of toArray(values as string | string[] | number | number[])) {
      matchValue(
        detections,
        technology,
        technology[type][key] ?? [],
        String(value),
        // A bare global such as `Vue.version` holds the version itself, while a
        // boolean global only proves the technology is present.
        (type === "js" || type === "runtime") && typeof value !== "boolean",
        `${type}:${key}`,
      );
    }
  }
}

export function matchDom(detections: RawDetection[], technology: Technology, dom: PageSignals["dom"]) {
  for (const rule of technology.dom) {
    const found = dom[rule.selector];
    if (!found) continue;

    const nodes = Array.isArray(found) ? found : [found];

    // A bare selector proves presence once, no matter how many nodes match.
    if (rule.exists) {
      detections.push({
        technology,
        version: "",
        confidence: 100,
        versionConfidence: 0,
        evidence: [],
        signals: [`dom:${rule.selector}`],
        origins: [null],
      });
    }

    for (const node of nodes) {
      for (const [attribute, patterns] of Object.entries(rule.attributes)) {
        const value = node.attributes[attribute];
        if (value === undefined) continue;
        const before = detections.length;
        matchValue(detections, technology, patterns, value);
        for (let position = before; position < detections.length; position += 1) {
          detections[position]?.signals.push(`dom:${rule.selector}`);
        }
      }

      for (const [property, patterns] of Object.entries(rule.properties)) {
        const value = node.properties?.[property];
        if (value === undefined) continue;
        const before = detections.length;
        matchValue(detections, technology, patterns, String(value));
        for (let position = before; position < detections.length; position += 1) {
          detections[position]?.signals.push(`dom:${rule.selector}`);
        }
      }

      if (rule.text.length && node.text) {
        const before = detections.length;
        matchValue(detections, technology, rule.text, node.text);
        for (let position = before; position < detections.length; position += 1) {
          detections[position]?.signals.push(`dom:${rule.selector}`);
        }
      }
    }
  }
}
