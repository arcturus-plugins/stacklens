// Turning raw channel hits into the final list: merge per technology, then
// implies → excludes → requires until the set stops changing.
import { MAX_VERSION_LENGTH } from "./patterns";
import type { Index } from "./build";
import type { RawDetection } from "./matching";
import type { VersionEvidence } from "./types";

// Version evidence is ranked by how directly it reflects the running copy:
// an instantiated app object beats a global, which beats a file name or a
// header. Ties fall back to the pattern confidence and then string length.
const SOURCE_PRIORITY: Record<string, number> = {
  runtime: 90,
  js: 80,
  scriptText: 70,
  styleText: 70,
  scriptSrc: 60,
  styleSrc: 60,
  url: 50,
  headers: 40,
  meta: 40,
  cookies: 35,
  comments: 30,
  text: 20,
  css: 20,
  xhr: 20,
  dom: 20,
  robots: 10,
  protocol: 10,
};

function evidenceScore(item: VersionEvidence): number {
  const channel = item.source.split(":")[0] ?? "";
  return (SOURCE_PRIORITY[channel] ?? 0) * 1_000_000 + item.confidence * 1_000 + Math.min(item.version.length, MAX_VERSION_LENGTH);
}

function usableVersion(version: string): boolean {
  return version.length > 0 && version.length <= MAX_VERSION_LENGTH && (Number.parseInt(version, 10) || 0) < 10000;
}

function mergeDetections(detections: RawDetection[]): RawDetection[] {
  const merged: RawDetection[] = [];
  const positions = new Map<string, number>();

  for (const detection of detections) {
    const name = detection.technology.name;
    const position = positions.get(name);

    if (position === undefined) {
      positions.set(name, merged.length);
      merged.push({ ...detection });
      continue;
    }

    const current = merged[position];
    if (!current) continue;

    const evidence = [...current.evidence, ...detection.evidence].filter((item) => usableVersion(item.version));
    evidence.sort((a, b) => evidenceScore(b) - evidenceScore(a));
    const best = evidence[0];

    merged[position] = {
      technology: current.technology,
      confidence: Math.min(100, current.confidence + detection.confidence),
      version: best?.version ?? current.version,
      versionConfidence: best?.confidence ?? current.versionConfidence,
      evidence,
      signals: [...new Set([...current.signals, ...detection.signals])],
      origins: [...new Set([...current.origins, ...detection.origins])],
    };
  }

  return merged;
}

function applyExcludes(resolved: RawDetection[], index: Index): boolean {
  let changed = false;

  for (const { technology } of [...resolved]) {
    for (const name of technology.excludes) {
      if (!index.byName.has(name)) continue;

      for (let position = resolved.length - 1; position >= 0; position -= 1) {
        if (resolved[position]?.technology.name === name) {
          resolved.splice(position, 1);
          changed = true;
        }
      }
    }
  }

  return changed;
}

function applyImplies(resolved: RawDetection[], index: Index): boolean {
  let changed = false;
  let added = true;

  while (added && resolved.length) {
    added = false;

    for (const { technology } of [...resolved]) {
      for (const name of technology.implies) {
        const target = index.byName.get(name);
        if (!target) continue;
        if (resolved.some((entry) => entry.technology.name === name)) continue;

        resolved.push({
          technology: target,
          confidence: 90,
          version: "",
          versionConfidence: 0,
          evidence: [],
          signals: ["implies"],
          origins: [null],
        });
        added = true;
        changed = true;
      }
    }
  }

  return changed;
}

/**
 * Apply implies and excludes until they stop fighting. Exclusion has to run
 * after implication too: otherwise a technology that A rules out can be put
 * back by something else that implies it.
 */
function resolveDependencies(resolved: RawDetection[], index: Index) {
  for (let pass = 0; pass < 6; pass += 1) {
    const implied = applyImplies(resolved, index);
    const excluded = applyExcludes(resolved, index);
    if (!implied && !excluded) break;
  }
}

function applyRequires(resolved: RawDetection[]) {
  let changed = true;

  while (changed && resolved.length) {
    changed = false;

    for (let position = resolved.length - 1; position >= 0; position -= 1) {
      const current = resolved[position];
      if (!current) continue;

      const technology = current.technology;
      if (!technology.requires.length && !technology.requiresCategory.length) continue;

      const others = resolved.filter((entry) => entry !== current);
      const names = new Set(others.map((entry) => entry.technology.name));
      const hasTechnologies = !technology.requires.length || technology.requires.some((requirement) => names.has(requirement.name));
      const hasCategory = !technology.requiresCategory.length || technology.requiresCategory.some((id) => others.some((entry) => entry.technology.categories.includes(id)));

      if (hasTechnologies && hasCategory) continue;

      resolved.splice(position, 1);
      changed = true;
    }
  }
}

/** Merge, resolve relationships, drop unmet requirements. Mutates the list. */
export function resolveDetections(detections: RawDetection[], index: Index): RawDetection[] {
  const resolved = mergeDetections(detections);
  resolveDependencies(resolved, index);
  applyRequires(resolved);

  return resolved;
}
