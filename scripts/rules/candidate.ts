// The queue format shared by the discovery and drafting scripts, and the one
// place that turns a candidate into a rule entry. Keeping the shaping here means
// the report can print exactly what would be written.
import type { RuleList } from "../../src/engine/types.ts";

/** One package that survived discovery, with the evidence behind it. */
export interface Candidate {
  package: string;
  version: string;
  /** Proposed technology name. */
  name: string;
  categories: string[];
  /** Monthly jsDelivr hits: proof that real pages load the package. */
  cdnHits: number;
  weeklyDownloads: number;
  publishedAt: string;
  license: string;
  homepage: string;
  repository: string;
  description: string;
  keywords: string[];
  /** The browser bundle jsDelivr serves, and its absolute URL. */
  bundle: { path: string; size: number; url: string };
  sources: string[];
  scriptSrc: RuleList;
  /** Higher sorts first; only used to order the queue. */
  score: number;
  /** npm searches that surfaced this package. */
  queries: string[];
  /** Things a reviewer should check before promoting the rule. */
  warnings: string[];
}

/**
 * A server-side or infrastructure package. These never load a browser bundle, so
 * the CDN signal cannot vouch for them and nothing is promoted automatically: the
 * rule has to be written against a response header, a cookie, a meta tag or a URL
 * that only that product emits, and that evidence needs a human eye.
 */
export interface ServerCandidate {
  package: string;
  version: string;
  name: string;
  categories: string[];
  weeklyDownloads: number;
  publishedAt: string;
  license: string;
  homepage: string;
  repository: string;
  description: string;
  keywords: string[];
  /** Registry pages that back the entry. */
  sources: string[];
  /** Signals worth probing on a live site to prove the product is there. */
  probes: string[];
  /** npm searches that surfaced this package. */
  queries: string[];
  warnings: string[];
}

export interface CandidateQueue {
  generatedAt: string;
  queries: string[];
  serverQueries: string[];
  scanned: {
    packages: number;
    afterDownloads: number;
    withBundle: number;
    failedQueries: number;
  };
  candidates: Candidate[];
  serverCandidates: ServerCandidate[];
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * CDN paths that only exist for this package. A page that loads the package from
 * jsDelivr, unpkg or esm.sh is running it; no other product can produce the same
 * URL, which is the strength the contribution guide asks for.
 */
export function buildScriptSrc(pkg: string): RuleList {
  const escaped = escapeRegExp(pkg);
  return [
    { pattern: `jsdelivr\\.net/npm/${escaped}@([\\d.]+)`, version: 1 },
    { pattern: `unpkg\\.com/${escaped}@([\\d.]+)`, version: 1 },
    { pattern: `esm\\.sh/${escaped}@([\\d.]+)`, version: 1 },
  ];
}

export function buildSources(candidate: Pick<Candidate, "package" | "homepage" | "repository" | "bundle">): string[] {
  const pkg = candidate.package;
  const urls = [`https://www.npmjs.com/package/${pkg}`, `https://www.jsdelivr.com/package/npm/${pkg}`, candidate.homepage, candidate.repository, candidate.bundle.url];
  const valid = urls.filter((url) => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  });
  return [...new Set(valid)];
}

/** Registry pages for a server-side package; there is no CDN asset to cite. */
export function buildServerSources(candidate: Pick<ServerCandidate, "package" | "homepage" | "repository">): string[] {
  const pkg = candidate.package;
  const urls = [`https://www.npmjs.com/package/${pkg}`, `https://registry.npmjs.org/${pkg}/latest`, candidate.homepage, candidate.repository];
  const valid = urls.filter((url) => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  });
  return [...new Set(valid)];
}

/** The JSON entry a promotion would append to the shard. */
export function buildRuleEntry(candidate: Candidate, created: string): Record<string, unknown> {
  return {
    name: candidate.name,
    categories: candidate.categories,
    sources: candidate.sources,
    evidence: {
      author: "StackLens monthly discovery",
      created,
      license: "public package registry metadata",
      verification: "documented",
      positives: [candidate.bundle.url],
      negatives: [`a page that only mentions "${candidate.name}" in copy and loads no CDN asset`],
    },
    scriptSrc: candidate.scriptSrc,
  };
}
