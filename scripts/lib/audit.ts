// Shape of docs/live-audit-raw.json — the file live-audit writes and the
// analysis scripts (analysis, diagnosis, compare, merge, acceptance) read.
//
// One record per site: what StackLens reported, what Wappalyzer reported, and
// the raw Wappalyzer hits (channel + matched text) used only to explain a
// difference. Nothing here imports Wappalyzer rules.
import { isObject } from "./json.ts";

export interface AuditDetection {
  name: string;
  version: string;
  confidence?: number;
  categories: string[];
  /** Only the evidence sources, the version itself lives in `version`. */
  versionEvidence?: string[];
  /** Which page signals matched, e.g. `js:jQuery.fn.jquery`. */
  signals?: string[];
  /** Hosts the evidence came from, when it came from another site's files. */
  origins?: string[];
  /** True when nothing on the page itself proves the technology. */
  embedded?: boolean;
}

export interface AuditSide {
  detections: AuditDetection[];
  error?: string;
  elapsed?: number | null;
  timings?: Record<string, number> | null;
}

export interface WappalyzerHit {
  name: string;
  /** Pattern type Wappalyzer matched: headers, scripts, js, dom, … */
  type: string;
  /** Matched text, truncated to 160 characters by the producer. */
  match: string;
  version: string;
}

export interface WappalyzerRaw {
  tab: WappalyzerHit[];
  host: WappalyzerHit[];
}

export interface AuditRecord {
  url: string;
  category?: string;
  startedAt: string;
  loaded?: boolean;
  loadTimedOut?: boolean;
  finalUrl?: string | null;
  title?: string | null;
  /** Missing when the site failed before StackLens ran. */
  stacklens?: AuditSide;
  /** Missing when the site failed before Wappalyzer was queried. */
  wappalyzer?: AuditSide;
  wappalyzerRaw?: WappalyzerRaw;
  ok: boolean;
  error?: string;
  ms?: number;
}

export interface AuditSummary {
  sites: number;
  valid: number;
  failed: number;
  stacklensDetections: number;
  wappalyzerDetections: number;
  /** Rounded to two decimals by the producer. */
  avgStacklensPerSite: number;
  avgWappalyzerPerSite: number;
  sharedTechnologies: number;
  stacklensOnly: number;
  wappalyzerOnly: number;
  stacklensVersioned: number;
  wappalyzerVersioned: number;
}

export interface AuditFile {
  generatedAt: string;
  summary?: Partial<AuditSummary>;
  records: AuditRecord[];
}

export function detectionsOf(side: AuditSide | undefined): AuditDetection[] {
  return side?.detections ?? [];
}

/**
 * Round-trip summary over a set of records. Used by live-audit while it runs and
 * by merge-audit when stitching interrupted runs together, so both report the
 * same numbers for the same records.
 */
export function summarize(records: AuditRecord[]): AuditSummary {
  const valid = records.filter((r) => r.ok);
  const slTotal = valid.reduce((n, r) => n + detectionsOf(r.stacklens).length, 0);
  const waTotal = valid.reduce((n, r) => n + detectionsOf(r.wappalyzer).length, 0);
  const shared = new Set<string>();
  const onlySl = new Set<string>();
  const onlyWa = new Set<string>();
  for (const r of valid) {
    const a = new Set(detectionsOf(r.stacklens).map((d) => d.name));
    const b = new Set(detectionsOf(r.wappalyzer).map((d) => d.name));
    for (const n of a) (b.has(n) ? shared : onlySl).add(n);
    for (const n of b) if (!a.has(n)) onlyWa.add(n);
  }
  return {
    sites: records.length,
    valid: valid.length,
    failed: records.length - valid.length,
    stacklensDetections: slTotal,
    wappalyzerDetections: waTotal,
    avgStacklensPerSite: valid.length ? +(slTotal / valid.length).toFixed(2) : 0,
    avgWappalyzerPerSite: valid.length ? +(waTotal / valid.length).toFixed(2) : 0,
    sharedTechnologies: shared.size,
    stacklensOnly: onlySl.size,
    wappalyzerOnly: onlyWa.size,
    stacklensVersioned: valid.reduce((n, r) => n + detectionsOf(r.stacklens).filter((d) => d.version).length, 0),
    wappalyzerVersioned: valid.reduce((n, r) => n + detectionsOf(r.wappalyzer).filter((d) => d.version).length, 0),
  };
}

/** Number of detections on a side, used by the per-site and summary counters. */
export function countDetections(record: AuditRecord, side: "stacklens" | "wappalyzer"): number {
  return detectionsOf(record[side]).length;
}

/** True when a record carries the fields the analysis scripts rely on. */
export function isAuditFile(value: unknown): value is AuditFile {
  return isObject(value) && Array.isArray(value.records);
}
