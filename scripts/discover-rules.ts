// Monthly discovery pass. Two lanes, because not every technology a site runs is
// loaded by the page:
//
//   1. Browser lane — jsDelivr's monthly package ranking (what real pages loaded
//      through a CDN) crossed with npm search by category keyword, so a package
//      that only exists in lockfiles never enters the queue. Each survivor is
//      checked again for a manifest and a real browser bundle.
//   2. Server lane — backends, databases, caches, CDNs, WAFs and platforms found
//      by npm keyword, ranked by downloads. They never ship a script tag, so
//      nothing here is promoted automatically; the queue carries them so a
//      reviewer can write the header, cookie or meta rule they deserve.
//
// Everything the library can already describe is dropped.
// Reads src/signatures/data and scripts/rules/decisions.json.
// Writes docs/rule-candidates.json. No shard is touched here.
// Run: pnpm rules:discover [--refresh] [--limit N]
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { argNumber } from "./lib/args.ts";
import { displayName, inferCategory, isKnown, loadLibrary } from "./lib/library.ts";
import { disableCache, jsdelivrFiles, jsdelivrHits, jsdelivrTopPackages, mapLimit, npmManifest, searchNpm, sleep, weeklyDownloads } from "./lib/upstream.ts";
import type { CdnFile } from "./lib/upstream.ts";
import { errorText, isObject, isString } from "./lib/json.ts";
import { buildScriptSrc, buildServerSources, buildSources } from "./rules/candidate.ts";
import type { Candidate, CandidateQueue, ServerCandidate } from "./rules/candidate.ts";
import { buildToolingKeywords, buildToolingNamePattern, internalNamePattern, internalPartPattern, limits, queries, serverLimits, serverProbes, serverQueries } from "./rules/watchlist.ts";

const args = process.argv.slice(2);
if (args.includes("--refresh")) disableCache();
const limit = argNumber(args, "--limit", limits.maxCandidates);
const today = new Date().toISOString().slice(0, 10);

interface Decisions {
  rejected: Record<string, string>;
  promoted: Record<string, string>;
}

function readDecisions(): Decisions {
  try {
    const raw = JSON.parse(readFileSync(join(process.cwd(), "scripts", "rules", "decisions.json"), "utf8")) as unknown;
    const entry = isObject(raw) ? raw : {};
    const section = (value: unknown): Record<string, string> => {
      const out: Record<string, string> = {};
      if (!isObject(value)) return out;
      for (const [key, reason] of Object.entries(value)) if (isString(reason)) out[key] = reason;
      return out;
    };
    return { rejected: section(entry.rejected), promoted: section(entry.promoted) };
  } catch {
    return { rejected: {}, promoted: {} };
  }
}

/** What the npm search channel knows about a package; absent for CDN-only names. */
interface Sighting {
  name: string;
  description: string;
  keywords: string[];
  date: string;
  queries: string[];
  fallbackCategory: string;
}

/** The browser-facing bundle among a package's files, or null when there is none. */
function pickBundle(files: CdnFile[]): CdnFile | null {
  let best: CdnFile | null = null;
  let bestScore = Number.NEGATIVE_INFINITY;

  for (const file of files) {
    if (!/\.js$/i.test(file.name)) continue;
    if (file.size < 1024) continue;
    if (/\/(?:esm?|es20\d\d|modules?|internal|chunks?|src|test|tests|__tests__)\//i.test(file.name)) continue;

    let score = 0;
    if (/\.min\.js$/i.test(file.name)) score += 40;
    if (/umd|universal|\.browser\./i.test(file.name)) score += 25;
    if (/\/(?:dist|build|bundles?)\//i.test(file.name)) score += 15;
    if (/(?:^|\/)(?:index|main)\.js$/.test(file.name)) score += 5;
    score -= (file.name.match(/\//g)?.length ?? 0) * 3;
    score += Math.min(10, Math.log10(file.size) * 2);

    if (score > bestScore) {
      bestScore = score;
      best = file;
    }
  }

  return best;
}

function ageInDays(date: string): number {
  const published = Date.parse(date);
  if (!Number.isFinite(published)) return Number.NaN;
  return (Date.now() - published) / 86_400_000;
}

function scoreOf(cdnHits: number, downloads: number, publishedAt: string): number {
  const traffic = Math.log10(Math.max(cdnHits, 1)) * 100;
  const installs = Math.log10(Math.max(downloads, 1)) * 20;
  const age = ageInDays(publishedAt);
  const freshness = Number.isFinite(age) ? Math.max(0, 60 - age / 20) : 0;
  return Math.round(traffic + installs + freshness);
}

const library = loadLibrary();
const decisions = readDecisions();
const failures: string[] = [];

/** Names we never propose: already covered, already judged, or build tooling. */
function blocked(name: string): boolean {
  if (name.length < limits.minNameLength) return true;
  if (buildToolingNamePattern.test(name) || internalNamePattern.test(name) || internalPartPattern.test(name)) return true;
  if (decisions.rejected[name] !== undefined || decisions.promoted[name] !== undefined) return true;
  return isKnown(library, name);
}

/** Channel 1: what the CDN actually served this month. */
const cdnHits = new Map<string, number>();
try {
  for (const rank of await jsdelivrTopPackages()) {
    if (blocked(rank.name)) continue;
    cdnHits.set(rank.name, rank.hits);
  }
} catch (error) {
  failures.push(`jsDelivr ranking: ${errorText(error)}`);
}

/** Channel 2: npm search by category, kept only where the CDN confirms traffic. */
const searched = await mapLimit(queries, 2, async (query) => {
  // The registry search endpoint throttles bursts; a lost query is a lost slice
  // of the week's discovery.
  await sleep(120);
  try {
    return { query, hits: (await searchNpm(query.text, limits.perQuery)).slice(0, limits.perQueryKept) };
  } catch (error) {
    failures.push(`${query.text}: ${errorText(error)}`);
    return { query, hits: [] };
  }
});

const sightings = new Map<string, Sighting>();
for (const { query, hits } of searched) {
  for (const hit of hits) {
    if (blocked(hit.name)) continue;
    if (buildToolingKeywords.some((keyword) => hit.keywords.includes(keyword))) continue;
    const age = ageInDays(hit.date);
    if (Number.isFinite(age) && age > limits.maxAgeDays) continue;

    const existing = sightings.get(hit.name);
    if (existing) {
      if (!existing.queries.includes(query.text)) existing.queries.push(query.text);
      continue;
    }
    sightings.set(hit.name, {
      name: hit.name,
      description: hit.description,
      keywords: hit.keywords,
      date: hit.date,
      queries: [query.text],
      fallbackCategory: query.category,
    });
  }
}

async function addSearchOnlyCandidates(): Promise<void> {
  const named = [...sightings.values()];
  const downloads = await weeklyDownloads(named.map((item) => item.name));
  const pool = named
    .filter((item) => (downloads.get(item.name) ?? 0) >= limits.minWeeklyDownloads && !cdnHits.has(item.name))
    .sort((a, b) => (downloads.get(b.name) ?? 0) - (downloads.get(a.name) ?? 0))
    .slice(0, limits.maxCdnChecks);

  const stats = await mapLimit(pool, 5, (item) => jsdelivrHits(item.name));
  pool.forEach((item, index) => {
    const hits = stats[index] ?? null;
    if (hits !== null && hits >= limits.minCdnHits) cdnHits.set(item.name, hits);
  });
}

await addSearchOnlyCandidates();

const ranked = [...cdnHits.entries()].sort((a, b) => b[1] - a[1]).slice(0, limits.maxManifests);
const downloads = await weeklyDownloads(ranked.map(([name]) => name));

const built: Candidate[] = [];
await mapLimit(ranked, 5, async ([name, hits]) => {
  const manifest = await npmManifest(name);
  if (!manifest || !manifest.version || manifest.deprecated) return;

  const files = await jsdelivrFiles(name, manifest.version);
  const bundle = pickBundle(files);
  if (!bundle) return;

  const sighting = sightings.get(name);
  const weekly = downloads.get(name) ?? 0;
  const display = displayName(name);
  const category = inferCategory(library, manifest.keywords.length ? manifest.keywords : (sighting?.keywords ?? []), sighting?.fallbackCategory ?? "js-library");
  const warnings: string[] = [];

  if (!manifest.license) warnings.push("the registry lists no license");
  if (!manifest.homepage && !manifest.repository) warnings.push("no homepage and no repository");
  if (!manifest.keywords.length) warnings.push("the registry lists no keywords, so the category is a guess");
  if (/^[0-9]/.test(display)) warnings.push("the display name starts with a digit");
  if (display.split(" ").length > 3) warnings.push("the display name is long; check how the vendor writes it");

  const candidate: Candidate = {
    package: name,
    version: manifest.version,
    name: display,
    categories: [category],
    cdnHits: hits,
    weeklyDownloads: weekly,
    publishedAt: sighting?.date ?? "",
    license: manifest.license,
    homepage: manifest.homepage,
    repository: manifest.repository,
    description: manifest.description || sighting?.description || "",
    keywords: manifest.keywords.length ? manifest.keywords : (sighting?.keywords ?? []),
    bundle: { path: bundle.name, size: bundle.size, url: `https://cdn.jsdelivr.net/npm/${name}@${manifest.version}${bundle.name}` },
    sources: [],
    scriptSrc: buildScriptSrc(name),
    score: scoreOf(hits, weekly, sighting?.date ?? ""),
    queries: sighting?.queries ?? [],
    warnings,
  };
  candidate.sources = buildSources(candidate);
  built.push(candidate);
});

const candidates = built.sort((a, b) => b.score - a.score).slice(0, limit);

/** The server lane: same search, no CDN gate, no bundle, no promotion. */
const serverSightings = new Map<string, Sighting>();
const serverSearched = await mapLimit(serverQueries, 2, async (query) => {
  await sleep(120);
  try {
    return { query, hits: (await searchNpm(query.text, limits.perQuery)).slice(0, serverLimits.perQueryKept) };
  } catch (error) {
    failures.push(`${query.text}: ${errorText(error)}`);
    return { query, hits: [] };
  }
});

for (const { query, hits } of serverSearched) {
  for (const hit of hits) {
    // A package the browser lane already queued has a CDN rule; listing it twice
    // would make the report look like it found more than it did.
    if (blocked(hit.name) || cdnHits.has(hit.name)) continue;
    if (buildToolingKeywords.some((keyword) => hit.keywords.includes(keyword))) continue;
    const age = ageInDays(hit.date);
    if (Number.isFinite(age) && age > serverLimits.maxAgeDays) continue;

    const existing = serverSightings.get(hit.name);
    if (existing) {
      if (!existing.queries.includes(query.text)) existing.queries.push(query.text);
      continue;
    }
    serverSightings.set(hit.name, {
      name: hit.name,
      description: hit.description,
      keywords: hit.keywords,
      date: hit.date,
      queries: [query.text],
      fallbackCategory: query.category,
    });
  }
}

const serverNamed = [...serverSightings.values()];
const serverDownloads = await weeklyDownloads(serverNamed.map((item) => item.name));
const serverPool = serverNamed
  .filter((item) => (serverDownloads.get(item.name) ?? 0) >= serverLimits.minWeeklyDownloads)
  .sort((a, b) => (serverDownloads.get(b.name) ?? 0) - (serverDownloads.get(a.name) ?? 0))
  .slice(0, serverLimits.maxManifests);

const serverBuilt: ServerCandidate[] = [];
await mapLimit(serverPool, 5, async (item) => {
  const manifest = await npmManifest(item.name);
  if (!manifest || !manifest.version || manifest.deprecated) return;

  const keywords = manifest.keywords.length ? manifest.keywords : item.keywords;
  const category = inferCategory(library, keywords, item.fallbackCategory);
  const warnings: string[] = [];
  const display = displayName(item.name);

  // A vendor site is what separates a product from a library that only exists to
  // be imported by something else. Without one there is nothing to probe.
  if (!manifest.homepage) return;
  if (!manifest.license) warnings.push("the registry lists no license");
  if (!manifest.repository) warnings.push("no repository link");
  if (/^[0-9]/.test(display)) warnings.push("the display name starts with a digit");

  const candidate: ServerCandidate = {
    package: item.name,
    version: manifest.version,
    name: display,
    categories: [category],
    weeklyDownloads: serverDownloads.get(item.name) ?? 0,
    publishedAt: item.date,
    license: manifest.license,
    homepage: manifest.homepage,
    repository: manifest.repository,
    description: manifest.description || item.description,
    keywords,
    sources: [],
    probes: [serverProbes[category] ?? "a response header, a cookie or a meta tag only this product emits"],
    queries: item.queries,
    warnings,
  };
  candidate.sources = buildServerSources(candidate);
  serverBuilt.push(candidate);
});

const serverCandidates = serverBuilt.slice(0, serverLimits.maxCandidates);

const queue: CandidateQueue = {
  generatedAt: new Date().toISOString(),
  queries: queries.map((query) => query.text),
  serverQueries: serverQueries.map((query) => query.text),
  scanned: {
    packages: cdnHits.size,
    afterDownloads: ranked.length,
    withBundle: built.length,
    failedQueries: failures.length,
  },
  candidates,
  serverCandidates,
};

const output = join(process.cwd(), "docs", "rule-candidates.json");
writeFileSync(output, `${JSON.stringify(queue, null, 2)}\n`);

console.log(`queries     ${queries.length} (${failures.length} failed)`);
console.log(`cdn names   ${cdnHits.size} not yet in the library, with real jsDelivr traffic`);
console.log(`checked     ${ranked.length} manifests, ${built.length} have a usable browser bundle`);
console.log(`candidates  ${candidates.length}`);
if (failures.length) for (const line of failures) console.log(`  ! ${line}`);
for (const candidate of candidates) {
  const hits = Math.round(candidate.cdnHits / 1_000_000).toLocaleString("en-US");
  const weekly = Math.round(candidate.weeklyDownloads / 1000).toLocaleString("en-US");
  console.log(`  ${`${hits}M`.padStart(7)} cdn  ${`${weekly}k`.padStart(7)} npm  ${candidate.name.padEnd(24)} ${candidate.package.padEnd(34)} ${candidate.categories.join(",")}`);
}
console.log(`written     ${output}`);
console.log(`server      ${serverQueries.length} queries, ${serverSightings.size} unseen names, ${serverCandidates.length} listed for review`);
for (const candidate of serverCandidates) {
  const weekly = Math.round(candidate.weeklyDownloads / 1000).toLocaleString("en-US");
  console.log(`  ${`${weekly}k`.padStart(7)} npm  ${candidate.name.padEnd(24)} ${candidate.package.padEnd(34)} ${candidate.categories.join(",")}`);
}
console.log(`date        ${today}`);
