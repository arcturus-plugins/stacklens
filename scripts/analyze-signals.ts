// The backend half of monthly discovery.
//
// npm can tell us a package exists; it cannot tell us a website is running it.
// A backend, a CDN, a WAF or a cache announces itself through a response header
// or a cookie, and the live snapshots in tests/fixtures/live-snapshots.json are
// full of both. This pass lists the headers and cookies that no rule explains
// yet, with the sites they came from and a sample value, so the monthly review
// has evidence to write a `headers` or `cookies` rule from — never a guess.
// Reads tests/fixtures/live-snapshots.json and src/signatures/data.
// Writes docs/signal-gaps.md.
// Run: node scripts/analyze-signals.ts
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { asArray, isObject, readJson } from "./lib/json.ts";

const dataDir = join(process.cwd(), "src", "signatures", "data");
const snapshotPath = join(process.cwd(), "tests", "fixtures", "live-snapshots.json");
const reportPath = join(process.cwd(), "docs", "signal-gaps.md");

interface Site {
  url?: string;
  finalUrl?: string;
  category?: string;
  signals?: {
    headers?: Record<string, string>;
    cookies?: Record<string, unknown>;
  };
}

interface Snapshots {
  capturedAt?: string;
  sites?: Site[];
}

/**
 * Headers every server sends. They say nothing about which software sent them,
 * so listing them would bury the ones that do.
 */
const GENERIC = new Set([
  "accept-ch",
  "accept-patch",
  "accept-ranges",
  "age",
  "alt-svc",
  "cache-control",
  "connection",
  "content-disposition",
  "content-encoding",
  "content-language",
  "content-length",
  "content-range",
  "content-security-policy",
  "content-security-policy-report-only",
  "content-type",
  "cross-origin-embedder-policy",
  "cross-origin-opener-policy",
  "cross-origin-resource-policy",
  "date",
  "etag",
  "expect-ct",
  "expires",
  "keep-alive",
  "last-modified",
  "link",
  "location",
  "nel",
  "permissions-policy",
  "pragma",
  "referrer-policy",
  "report-to",
  "retry-after",
  "server-timing",
  "set-cookie",
  "strict-transport-security",
  "timing-allow-origin",
  "transfer-encoding",
  "upgrade",
  "upgrade-insecure-requests",
  "vary",
  "x-content-type-options",
  "x-dns-prefetch-control",
  "x-download-options",
  "x-frame-options",
  "x-permitted-cross-domain-policies",
  "x-ua-compatible",
  "x-xss-protection",
]);

const declaredHeaders = new Set<string>();
const declaredCookies = new Set<string>();

/** CORS headers are negotiated per response and belong to no product. */
function isGeneric(name: string): boolean {
  return GENERIC.has(name) || name.startsWith("access-control-");
}

for (const file of readdirSync(dataDir).filter((name) => name.endsWith(".json"))) {
  const shard = readJson<{ technologies?: unknown[] }>(join(dataDir, file));
  for (const tech of asArray(shard.technologies)) {
    if (!isObject(tech)) continue;
    if (isObject(tech.headers)) for (const key of Object.keys(tech.headers)) declaredHeaders.add(key.toLowerCase());
    if (isObject(tech.cookies)) for (const key of Object.keys(tech.cookies)) declaredCookies.add(key.toLowerCase());
  }
}

const snapshots = readJson<Snapshots>(snapshotPath);
const sites = asArray(snapshots.sites).filter(isObject) as Site[];

interface Sighting {
  name: string;
  sites: number;
  sample: string;
  hosts: string[];
}

function collect(pick: (site: Site) => Record<string, unknown> | undefined, declared: Set<string>, skipGeneric: boolean): Sighting[] {
  const found = new Map<string, Sighting>();

  for (const site of sites) {
    const values = pick(site);
    if (!values) continue;
    const host = (() => {
      try {
        return new URL(site.finalUrl ?? site.url ?? "").host;
      } catch {
        return "";
      }
    })();

    for (const [rawName, rawValue] of Object.entries(values)) {
      const name = rawName.toLowerCase();
      if (declared.has(name)) continue;
      if (skipGeneric && isGeneric(name)) continue;

      const sample = Array.isArray(rawValue) ? String(rawValue[0] ?? "") : typeof rawValue === "string" ? rawValue : "";
      const entry = found.get(name) ?? { name, sites: 0, sample: sample.slice(0, 60), hosts: [] };
      entry.sites += 1;
      if (host && entry.hosts.length < 4 && !entry.hosts.includes(host)) entry.hosts.push(host);
      if (!entry.sample && sample) entry.sample = sample.slice(0, 60);
      found.set(name, entry);
    }
  }

  return [...found.values()].sort((a, b) => b.sites - a.sites || a.name.localeCompare(b.name));
}

const headerGaps = collect((site) => site.signals?.headers, declaredHeaders, true);
const cookieGaps = collect((site) => site.signals?.cookies, declaredCookies, false);

function table(rows: string[][], empty: string): string {
  if (!rows.length) return empty;
  const [head = [], ...body] = rows;
  return [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...body.map((row) => `| ${row.join(" | ")} |`)].join("\n");
}

const escapeCell = (value: string): string => value.replace(/\|/g, "\\|").replace(/`/g, "'");

const report = `# Unexplained signals

Generated: ${new Date().toISOString()}
Snapshots: ${snapshotPath.split(/[\\/]/).slice(-3).join("/")}${snapshots.capturedAt ? ` (captured ${snapshots.capturedAt})` : ""}
Sites: ${sites.length} · response headers no rule reads: ${headerGaps.length} · cookies no rule reads: ${cookieGaps.length}

A header or a cookie that no rule mentions is where the backend coverage goes missing: an
origin server, a CDN, a WAF or a cache announces itself there and nothing in the library
notices. Pick an entry, confirm the value on the site, then write a \`headers\` or \`cookies\`
rule with that value as the pattern. Do not write a rule from the name alone — a header name
that appears on one host may be that host's own invention.

## Response headers

${table(
  [["Header", "Sites", "Sample value", "Hosts"], ...headerGaps.map((gap) => [`\`${gap.name}\``, String(gap.sites), escapeCell(gap.sample) || "_(empty)_", gap.hosts.join(", ")])],
  "_Every observed response header is explained by an existing rule._",
)}

## Cookies

${table([["Cookie", "Sites", "Hosts"], ...cookieGaps.map((gap) => [`\`${gap.name}\``, String(gap.sites), gap.hosts.join(", ")])], "_Every observed cookie is explained by an existing rule._")}
`;

writeFileSync(reportPath, report);

console.log(`sites       ${sites.length}`);
console.log(`headers     ${headerGaps.length} unread of ${declaredHeaders.size} declared keys`);
for (const gap of headerGaps.slice(0, 12)) console.log(`  ${String(gap.sites).padStart(3)} sites  ${gap.name.padEnd(32)} ${gap.sample.slice(0, 40)}`);
console.log(`cookies     ${cookieGaps.length} unread of ${declaredCookies.size} declared keys`);
for (const gap of cookieGaps.slice(0, 12)) console.log(`  ${String(gap.sites).padStart(3)} sites  ${gap.name}`);
console.log(`written     ${reportPath}`);
