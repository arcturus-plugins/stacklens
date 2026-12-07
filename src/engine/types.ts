// Type contract shared by database → engine → collector → popup.
// PageSignals is the engine's only input: adding a signal channel means adding a
// field here, collecting it in injected.ts, and gating it in engine's SIGNAL_TYPES.
// TechnologyDefinition is the JSON authoring format; Technology is the parsed one.

export interface VersionEvidence {
  /** Signal channel and key that supplied the version, e.g. `js:Vue.version`. */
  source: string;
  version: string;
  confidence: number;
}

/** Provenance recorded for independently authored rules. */
export interface RuleEvidence {
  author: string;
  created: string;
  license: string;
  /** documented = vendor docs; observed = real page; reviewed = both. */
  verification: "documented" | "observed" | "reviewed";
  positives?: string[];
  negatives?: string[];
}

export interface RuleObject {
  pattern: string;
  /** Capture group index that holds the version. */
  version?: number;
  /** Certainty of this single rule, 0-100. */
  confidence?: number;
}

export type Rule = string | RuleObject;
export type RuleList = Rule | Rule[];
export type RuleMap = Record<string, RuleList>;

export interface RawDomRule {
  selector: string;
  exists?: boolean;
  text?: RuleList;
  attributes?: Record<string, RuleList>;
  /** Element properties read from inside the page, for example `href`. */
  properties?: Record<string, RuleList>;
}

/** A technology that must be present before this rule is trusted. */
export type Requirement = string | { name: string; confidence?: number; version?: string };
export type RequirementList = Requirement | Requirement[];

export interface TechnologyDefinition {
  name: string;
  categories: string[];
  /** Public URLs that justify the rules: vendor docs or a real site using it. */
  sources?: string[];
  /** Authorship, licence and verification metadata for these rules. */
  evidence?: RuleEvidence;
  /** Window globals, for example `jQuery.fn.jquery`. */
  js?: RuleMap;
  /** Versions read from mounted app instances, for example `vue`. */
  runtime?: RuleMap;
  /** Cookie names. */
  cookies?: RuleMap;
  /** Response header names. */
  headers?: RuleMap;
  /** Meta tag names. */
  meta?: RuleMap;
  /** Script urls. */
  scriptSrc?: RuleList;
  /** Stylesheet urls. */
  styleSrc?: RuleList;
  /** Banner text from the first kilobytes of each stylesheet. */
  styleText?: RuleList;
  /** Banner text from the first kilobytes of each script. */
  scriptText?: RuleList;
  /** Inline script bodies. */
  scripts?: RuleList;
  /** Page url. */
  url?: RuleList;
  /** Transport protocol reported by the browser, for example h2 or h3. */
  protocol?: RuleList;
  /** Dom selectors or detailed dom rules. */
  dom?: (string | RawDomRule)[];
  /** Visible page text. */
  text?: RuleList;
  /** CSSOM rule text, one entry per rule. */
  css?: RuleList;
  /** Hostnames contacted through XMLHttpRequest / fetch. */
  xhr?: RuleList;
  /** HTML comments, for example build banners. */
  comments?: RuleList;
  /** robots.txt contents. */
  robots?: RuleList;
  /** Only detect this technology when these technologies are also present. */
  requires?: RequirementList;
  /** Only detect this technology when a technology in this category is present. */
  requiresCategory?: string[];
  /** Technologies this one implies. */
  implies?: string[];
  /** Technologies this one rules out. */
  excludes?: string[];
}

export interface Database {
  meta: {
    name: string;
    version: string;
    updated: string;
  };
  categories: Record<string, { name: string; priority: number }>;
  technologies: TechnologyDefinition[];
}

export interface Pattern {
  regex: RegExp | null;
  /** Set when the pattern is plain text and needs no regex. */
  literal?: string;
  confidence: number;
  version?: number;
  /** Version assembled from backreferences, for example `v\1`. */
  versionTemplate?: string;
}

export interface DomRule {
  selector: string;
  exists: boolean;
  text: Pattern[];
  attributes: Record<string, Pattern[]>;
  properties: Record<string, Pattern[]>;
}

export interface NormalizedRequirement {
  name: string;
  confidence?: number;
  version?: string;
}

export interface Technology {
  name: string;
  categories: string[];
  js: Record<string, Pattern[]>;
  runtime: Record<string, Pattern[]>;
  cookies: Record<string, Pattern[]>;
  headers: Record<string, Pattern[]>;
  meta: Record<string, Pattern[]>;
  scriptSrc: Pattern[];
  styleSrc: Pattern[];
  styleText: Pattern[];
  scriptText: Pattern[];
  scripts: Pattern[];
  url: Pattern[];
  protocol: Pattern[];
  dom: DomRule[];
  text: Pattern[];
  css: Pattern[];
  xhr: Pattern[];
  comments: Pattern[];
  robots: Pattern[];
  requires: NormalizedRequirement[];
  requiresCategory: string[];
  implies: string[];
  excludes: string[];
}

export interface DomMatch {
  attributes: Record<string, string>;
  properties?: Record<string, string | number | boolean>;
  text: string;
}

/** Everything gathered from a live page. */
export interface PageSignals {
  url: string;
  meta: Record<string, string[]>;
  cookies: Record<string, string[]>;
  headers: Record<string, string[]>;
  scriptSrc: string[];
  styleSrc: string[];
  styleText: string[];
  scriptText: string[];
  scripts: string[];
  /** Host of the file each `scripts` entry came from; "" for inline blocks. */
  scriptOrigins?: string[];
  protocol: string;
  js: Record<string, string | number | boolean>;
  runtime: Record<string, string>;
  dom: Record<string, DomMatch | DomMatch[]>;
  text?: string;
  css?: string[];
  xhr?: string[];
  comments?: string[];
  robots?: string;
}

export interface Detection {
  name: string;
  version: string;
  confidence: number;
  categories: { id: string; name: string; priority: number }[];
  /** All independent version clues, strongest first. */
  versionEvidence?: VersionEvidence[];
  /** Which page signals matched, e.g. `js:jQuery.fn.jquery` or `dom:.swiper`. */
  signals?: string[];
  /** Hosts whose files/requests produced this detection (empty for own-page evidence). */
  origins?: string[];
  /** True when every piece of evidence came from another site's resources. */
  embedded?: boolean;
}

export interface ScanResult {
  url: string;
  hostname: string;
  detections: Detection[];
  elapsed: number;
  /** Milliseconds spent per collection phase, for performance diagnosis. */
  timings?: Record<string, number>;
  scannedAt: number;
}

export interface ScanError {
  error: "restricted" | "failed";
  message: string;
}
