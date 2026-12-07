// Shapes of the report artefacts the audit pipeline writes and re-reads:
//   audit-analysis  → docs/live-audit-diff*.json
//   diagnose-misses → docs/live-audit-diagnosis*.json
//   audit-compare   → docs/live-audit*-compare.json
// write-acceptance reads all three, so the contract lives here rather than in
// the producing script.
import type { AuditSummary } from "./audit.ts";

export type VersionKind = "differ" | "sl-missing" | "wa-missing";

export interface DiffOnlyRow {
  name: string;
  count: number;
  sites: string[];
}

export interface DiffVersionRow {
  url: string;
  name: string;
  stacklens: string;
  wappalyzer: string;
  kind: VersionKind;
}

export interface DiffSiteRow {
  url: string;
  category: string | undefined;
  loaded: boolean | undefined;
  sl: number;
  wa: number;
  onlySl: string[];
  onlyWa: string[];
  versionConflicts: number;
}

export interface DiffReport {
  generatedAt: string;
  summary: Partial<AuditSummary>;
  waOnly: DiffOnlyRow[];
  slOnly: DiffOnlyRow[];
  versionRows: DiffVersionRow[];
  perSite: DiffSiteRow[];
}

export type MissCause = "missing-signature" | "rule-lacks-channel" | "pattern-mismatch" | "unsupported-channel" | "implied-by-wappalyzer";

export interface DiffMissCase {
  url: string;
  category: string | undefined;
  name: string;
  wappalyzerVersion: string;
  matchedType: string;
  matchedValue: string;
  cause: MissCause;
  detail: string;
  stacklensChannels: string[];
  stacklensSection: string | null;
}

export interface DiagnosisTech {
  name: string;
  count: number;
  causes: Record<string, number>;
  types: Record<string, number>;
  examples: string[];
}

export interface DiagnosisReport {
  generatedAt: string;
  validSites: number;
  totalMisses: number;
  impliedCount: number;
  causeTotals: Record<string, number>;
  typeTotals: Record<string, number>;
  technologies: DiagnosisTech[];
  cases: DiffMissCase[];
}

export interface MoveRow {
  name: string;
  fixed: number;
  broken: number;
  added: number;
  removed: number;
}

export interface CompareTotals {
  valid: number;
  slTotal: number;
  waTotal: number;
  slAvg: number;
  waAvg: number;
  slElapsedAvg: number;
}

export interface CompareReport {
  generatedAt: string;
  before: CompareTotals;
  after: CompareTotals;
  sharedSites: number;
  sharedDetections: { before: number; after: number };
  fixed: MoveRow[];
  removed: MoveRow[];
  broken: MoveRow[];
}
