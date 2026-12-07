// Rule patterns: turning signature text into something matchable, and pulling a
// version out of whatever that match captured. Nothing here knows about pages.
import type { Pattern, Rule } from "./types";

const VERSION_PATTERN = /^[A-Za-z0-9._+-]+$/;
const VERSION_LIKE = /^v?\d+(?:\.\d+)*(?:[-+][A-Za-z0-9.+-]+)?$/;
const PRERELEASE = /^(?:alpha|beta|rc|pre|preview|dev|canary|next|snapshot|nightly|insiders?|ea)\b/i;
const VERSION_PARTS = /^(v?)(\d+(?:\.\d+)*)(?:[-+]([A-Za-z0-9.+-]+))?$/;
const REGEX_META = /[\\^$.*+?()[\]{}|]/;

export const MAX_VERSION_LENGTH = 15;

export function normalizeVersion(version: unknown = ""): string {
  const value = String(version ?? "").trim();
  if (!value || !VERSION_PATTERN.test(value) || value.length > MAX_VERSION_LENGTH) return "";
  // Reject plain words, dates and long numeric hashes that happen to be
  // stored in a global or cookie. A real version starts with a digit (or v
  // plus a digit) and uses dotted components, optionally with a prerelease.
  if (!/^v?\d/.test(value)) return "";
  // A bare 6+ digit number is an id or a packed date, never a version.
  const base = value.replace(/^v/i, "");
  const parts = base.split(/[.+-]/);
  if (parts.length === 1 && /^\d{6,}$/.test(parts[0] ?? "")) return "";
  // An 8+ digit component is a timestamp or a hash inside a dotted string.
  if (parts.some((part) => /^\d{8,}$/.test(part))) return "";
  if (!VERSION_LIKE.test(value)) return "";

  // `0.0.0` is a build placeholder, not a release: Angular's source ships
  // `VERSION.full = "0.0.0-PLACEHOLDER"` and the release script rewrites it, so
  // anything built from source (Google's internal builds, snapshots) reports
  // 0.0.0 for every component. Displaying it is worse than showing no version.
  if (/^0\.0\.0(?:[-+.]|$)/.test(base)) return "";

  // Distribution suffixes such as `-aem`, `-slim` or `-min` describe the
  // build, not the release. Keep only recognised prerelease labels.
  const parsed = VERSION_PARTS.exec(value);
  if (parsed) {
    const [, prefix, core, suffix] = parsed;
    if (suffix && !PRERELEASE.test(suffix)) return `${prefix}${core}`;
    return value;
  }

  return value;
}

// Bound quantifiers so long script bodies cannot trigger runaway matching.
// Escaped literals (`\/`, `\+`, `\*`) stay untouched: rewriting `\*` into
// `\{0,250}` would silently turn a literal asterisk into a quantifier.
function boundQuantifiers(source: string): string {
  return source.replace(/\\.|[/+*]/g, (token) => {
    if (token === "/") return "\\/";
    if (token === "+") return "{1,250}";
    if (token === "*") return "{0,250}";
    return token;
  });
}

export function parseRule(rule: Rule): Pattern {
  const definition = typeof rule === "string" ? { pattern: rule } : rule;
  let confidence = definition.confidence ?? 100;
  let version = definition.version;
  let versionTemplate: string | undefined;
  let literal: string | undefined;

  // Patterns may carry `\;version:` and `\;confidence:` annotations. They are
  // stripped before matching so the annotation never becomes part of a regex.
  const [source, ...annotations] = definition.pattern.split("\\;");
  for (const annotation of annotations) {
    const separator = annotation.indexOf(":");
    if (separator < 0) continue;
    const key = annotation.slice(0, separator).toLowerCase();
    const value = annotation.slice(separator + 1);

    if (key === "version") {
      if (/^\d+$/.test(value)) version = Number(value);
      else versionTemplate = value;
    }

    if (key === "confidence") {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) confidence = Math.min(100, Math.max(0, parsed));
    }
  }

  const pattern = source ?? "";

  if (REGEX_META.test(pattern)) {
    let regex: RegExp | null = null;

    try {
      regex = new RegExp(boundQuantifiers(pattern), "i");
    } catch {
      regex = null;
    }

    return { regex, confidence, version, versionTemplate };
  }

  literal = pattern.toLowerCase();

  return { regex: null, literal, confidence, version, versionTemplate };
}

export function resolveVersion(pattern: Pattern, input: string, match?: RegExpExecArray | null): string {
  if (!pattern.regex || (pattern.version === undefined && !pattern.versionTemplate)) return "";

  // `matchValue` already ran the regex; reuse its result instead of executing
  // the same expression a second time over the same text.
  const found = match ?? pattern.regex.exec(input);
  if (!found) return "";

  if (pattern.versionTemplate) {
    let resolved = pattern.versionTemplate;

    // `\;version:\1?beta:stable` keeps conditional suffixes readable.
    const ternary = /\\(\d)\?([^:]+):(.*)$/.exec(resolved);
    if (ternary) {
      const group = found[Number(ternary[1])] ?? "";
      resolved = resolved.replace(ternary[0] ?? "", group ? (ternary[2] ?? "") : (ternary[3] ?? ""));
    }

    resolved = resolved.replace(/\\(\d)/g, (_, index: string) => found[Number(index)] ?? "");
    resolved = resolved.replace(/\\[\d]/g, "");

    return normalizeVersion(resolved);
  }

  return normalizeVersion(found[pattern.version as number] ?? "");
}
