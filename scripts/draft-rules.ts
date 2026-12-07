// Turns the discovery queue into shard entries.
// Reads docs/rule-candidates.json and src/signatures/data, validates every
// proposed entry against the same invariants the audit enforces, and writes
// docs/rule-discovery.md. With --apply it also appends to
// src/signatures/data/discovered.json and records the packages in
// scripts/rules/decisions.json so later runs do not re-propose them.
// Run: pnpm rules:draft [--apply] [--limit N]
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { argNumber } from "./lib/args.ts";
import { loadLibrary } from "./lib/library.ts";
import { asArray, isObject, isString, jsonText, readJson } from "./lib/json.ts";
import { buildRuleEntry } from "./rules/candidate.ts";
import type { Candidate, CandidateQueue } from "./rules/candidate.ts";
import { limits, productKeywords } from "./rules/watchlist.ts";

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const limit = argNumber(args, "--limit", limits.maxPromotions);
const created = new Date().toISOString().slice(0, 10);
const dataDir = join(process.cwd(), "src", "signatures", "data");
const queuePath = join(process.cwd(), "docs", "rule-candidates.json");
const shardPath = join(dataDir, "discovered.json");
const decisionsPath = join(process.cwd(), "scripts", "rules", "decisions.json");
const reportPath = join(process.cwd(), "docs", "rule-discovery.md");

interface Shard {
  technologies: Record<string, unknown>[];
}

const queue = readJson<CandidateQueue>(queuePath);
const library = loadLibrary();
const shard: Shard = existsSync(shardPath) ? readJson<Shard>(shardPath) : { technologies: [] };

function patternOf(rule: unknown): string {
  if (isString(rule)) return rule;
  if (isObject(rule) && isString(rule.pattern)) return rule.pattern;
  return "";
}

/** Names and rule strings already shipped, so a run never duplicates one. */
const usedNames = new Set(library.names);
const usedPatterns = new Set<string>();

for (const file of readdirSync(dataDir).filter((name) => name.endsWith(".json"))) {
  const parsed = readJson<{ technologies?: unknown[] }>(join(dataDir, file));
  for (const tech of asArray(parsed.technologies)) {
    if (!isObject(tech)) continue;
    if (isString(tech.name)) usedNames.add(tech.name.toLowerCase());
    for (const rule of asArray(tech.scriptSrc)) {
      const pattern = patternOf(rule);
      if (pattern) usedPatterns.add(pattern.toLowerCase());
    }
  }
}

function groupCount(pattern: string): number {
  try {
    const regex = new RegExp(`${pattern}|`);
    return (regex.exec("")?.length ?? 1) - 1;
  } catch {
    return -1;
  }
}

interface Verdict {
  candidate: Candidate;
  entry: Record<string, unknown> | null;
  reasons: string[];
}

/** Names and rules this run has already claimed, so two candidates cannot collide. */
const reservedNames = new Set<string>();
const reservedPatterns = new Set<string>();

function judge(candidate: Candidate): Verdict {
  const reasons: string[] = [];

  if (usedNames.has(candidate.name.toLowerCase()) || reservedNames.has(candidate.name.toLowerCase())) reasons.push("the name is already in the library");
  if (candidate.sources.length < 2) reasons.push("fewer than two sources");
  if (!library.categories.has(candidate.categories[0] ?? "")) reasons.push(`category ${candidate.categories[0] ?? "(none)"} is not defined`);

  for (const rule of asArray(candidate.scriptSrc)) {
    const pattern = patternOf(rule);
    if (!pattern) {
      reasons.push("an empty rule");
      continue;
    }
    if (usedPatterns.has(pattern.toLowerCase()) || reservedPatterns.has(pattern.toLowerCase())) reasons.push(`the rule already exists: ${pattern}`);
    const groups = groupCount(pattern);
    if (groups < 0) reasons.push(`the regular expression does not compile: ${pattern}`);
    else if (isObject(rule) && typeof rule.version === "number" && rule.version > groups) reasons.push(`the version capture group does not exist: ${pattern}`);
  }

  if (candidate.weeklyDownloads < limits.minPromoteDownloads) {
    reasons.push(`weekly downloads below the promotion bar (${limits.minPromoteDownloads.toLocaleString("en-US")})`);
  }
  if (candidate.cdnHits < limits.minPromoteCdnHits) {
    reasons.push(`monthly CDN hits below the promotion bar (${limits.minPromoteCdnHits.toLocaleString("en-US")})`);
  }
  if (!candidate.homepage && !candidate.repository) reasons.push("no homepage and no repository");
  if (!candidate.license) reasons.push("the registry lists no license");
  if (!candidate.keywords.length) reasons.push("the registry lists no keywords, so the category is a guess");
  if (candidate.keywords.length && !candidate.keywords.some((keyword) => productKeywords.includes(keyword.toLowerCase()))) {
    reasons.push("no keyword from the browser-product vocabulary");
  }

  if (reasons.length) return { candidate, entry: null, reasons };

  reservedNames.add(candidate.name.toLowerCase());
  for (const rule of asArray(candidate.scriptSrc)) reservedPatterns.add(patternOf(rule).toLowerCase());
  return { candidate, entry: buildRuleEntry(candidate, created), reasons };
}

const shardCount = shard.technologies.length;
const verdicts = queue.candidates.slice(0, Math.max(limit * 4, 40)).map(judge);
const passing = verdicts.filter((verdict) => verdict.entry);
const accepted = passing.slice(0, limit);
// Everything that passed but lost the promotion slot still belongs in the report,
// otherwise those candidates silently disappear from the review list.
const overflow = passing.slice(limit).map((verdict) => ({ ...verdict, reasons: ["over the promotion limit for this run (--limit)"] }));
const pending = [...overflow, ...verdicts.filter((verdict) => !verdict.entry)];

if (apply && accepted.length) {
  for (const verdict of accepted) {
    const entry = verdict.entry;
    if (!entry) continue;
    shard.technologies.push(entry);
  }
  writeFileSync(shardPath, jsonText(shard));

  const decisions = existsSync(decisionsPath) ? readJson<{ rejected?: Record<string, string>; promoted?: Record<string, string> }>(decisionsPath) : {};
  const promoted = { ...(decisions.promoted ?? {}) };
  for (const verdict of accepted) promoted[verdict.candidate.package] = created;
  writeFileSync(decisionsPath, jsonText({ rejected: decisions.rejected ?? {}, promoted }));
}

function table(rows: string[][]): string {
  if (!rows.length) return "_none_";
  const [head = [], ...body] = rows;
  const line = `| ${head.join(" | ")} |`;
  const rule = `| ${head.map(() => "---").join(" | ")} |`;
  return [line, rule, ...body.map((row) => `| ${row.join(" | ")} |`)].join("\n");
}

const thousands = (value: number): string => `${Math.round(value / 1000).toLocaleString("en-US")}k`;
const millions = (value: number): string => `${(value / 1_000_000).toLocaleString("en-US", { maximumFractionDigits: 1 })}M`;

const acceptedRows = accepted.map((verdict) => [
  verdict.candidate.name,
  `\`${verdict.candidate.package}\``,
  millions(verdict.candidate.cdnHits),
  thousands(verdict.candidate.weeklyDownloads),
  verdict.candidate.categories.join(", "),
  verdict.candidate.version,
]);

const pendingRows = pending.map((verdict) => [
  verdict.candidate.name,
  `\`${verdict.candidate.package}\``,
  millions(verdict.candidate.cdnHits),
  thousands(verdict.candidate.weeklyDownloads),
  verdict.candidate.categories.join(", "),
  [...new Set([...verdict.reasons, ...verdict.candidate.warnings])].join("; "),
]);

const serverCandidates = queue.serverCandidates ?? [];
const serverRows = serverCandidates.map((candidate) => [
  candidate.name,
  `\`${candidate.package}\``,
  thousands(candidate.weeklyDownloads),
  candidate.categories.join(", "),
  candidate.probes.join("; "),
]);

const report = `# Monthly rule discovery report

Generated: ${new Date().toISOString()}
Candidate queue: ${queue.generatedAt}
Scanned: ${queue.queries.length} browser queries and ${queue.serverQueries?.length ?? 0} server queries · ${queue.scanned.packages} packages the library does not cover · ${queue.scanned.withBundle} with a usable browser bundle

The \`discovered\` shard ${apply ? `went from ${shardCount} to ${shardCount + accepted.length} entries` : `holds ${shardCount} entries and would grow to ${shardCount + accepted.length}`}. A package already recorded in \`scripts/rules/decisions.json\` is never proposed again, so a second run in the same month writes nothing.

## ${apply ? "Written to discovered.json this run" : "Would be written to discovered.json"} (${accepted.length})

${apply ? "Written." : "Dry run (no --apply): nothing in the table below has been saved yet."}

${table([["Technology", "npm package", "Monthly CDN hits", "Weekly downloads", "Category", "Version"], ...acceptedRows])}

## Needs review (${pending.length})

Below the promotion bar, in conflict with an existing rule, or missing a source. Each one needs a human decision before it enters a shard.

${table([["Technology", "npm package", "Monthly CDN hits", "Weekly downloads", "Category", "Why"], ...pendingRows])}

## Server and infrastructure lane (${serverCandidates.length})

These packages never ship a script tag, so neither the CDN signal nor the registry can prove them. Probe the signal in the last column on a live site, then write the rule by hand from \`headers\`, \`cookies\`, \`meta\` or \`url\` — a CDN path would detect nothing.

${table([["Technology", "npm package", "Weekly downloads", "Category", "What to probe"], ...serverRows])}

## Notes

- Automatic promotion only covers "this package is definitely loaded from a CDN": the signal is a path on jsDelivr, unpkg or esm.sh that belongs to that package alone, so it cannot blame another product.
- Every entry carries npm and jsDelivr sources plus bundle evidence, but the level stays at the lowest rung, \`documented\`. Confirm it on a real site and upgrade it to \`reviewed\`.
- When reviewing, check first: whether the display name matches the vendor's spelling, whether the category is right, and whether the bundle is really a browser build and not a Node-only \`.cjs\`.
`;

writeFileSync(reportPath, report);

console.log(`queue       ${queue.candidates.length} candidates from ${queue.generatedAt}`);
console.log(`accepted    ${accepted.length}${apply ? " (written)" : " (dry run)"}`);
for (const verdict of accepted) console.log(`  + ${verdict.candidate.name}  ${verdict.candidate.package}@${verdict.candidate.version}`);
console.log(`pending     ${pending.length}`);
for (const verdict of pending.slice(0, 12)) console.log(`  - ${verdict.candidate.package}: ${verdict.reasons.join("; ")}`);
console.log(`server      ${serverCandidates.length} packages need a probe before they can become rules`);
console.log(`written     ${reportPath}`);
