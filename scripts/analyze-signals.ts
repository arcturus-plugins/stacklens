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
    scriptSrc?: string[];
    scripts?: string[];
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
const scriptRules: string[] = [];
const ruleStrings: string[] = [];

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
    for (const rule of asArray(tech.scriptSrc)) {
      if (typeof rule === "string") scriptRules.push(rule);
      else if (isObject(rule) && typeof rule.pattern === "string") scriptRules.push(rule.pattern);
    }
    for (const rule of [...asArray(tech.scripts), ...asArray(tech.scriptText), ...asArray(tech.js), ...asArray(tech.dom)]) {
      if (typeof rule === "string") ruleStrings.push(rule);
      else if (isObject(rule) && typeof rule.pattern === "string") ruleStrings.push(rule.pattern);
    }
  }
}

/** Rules carry `\;version:` / `\;confidence:` annotations the engine strips. */
function compilePattern(raw: string): RegExp | null {
  const body = raw.split("\\;")[0] ?? raw;
  try {
    return new RegExp(body, "i");
  } catch {
    return null;
  }
}

const scriptPatterns = scriptRules.map(compilePattern).filter((pattern): pattern is RegExp => pattern !== null);
const lowerRules = ruleStrings.map((rule) => rule.toLowerCase());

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

/** Last two labels: enough to tell a site host from an unrelated third party. */
function registrable(host: string): string {
  return host.split(".").slice(-2).join(".");
}

/**
 * The directory a build writes to, with hashed segments flattened:
 * /_next/static/chunks/94145.78b643fdca9abc8c.js -> /_next/static/chunks/
 */
function shapeOf(pathname: string): string {
  const parts = pathname.split("/").filter(Boolean).slice(0, -1).slice(0, 3);
  const kept = parts.map((part) => (/[0-9a-f]{8,}/i.test(part) ? "<hash>" : part));
  return kept.length ? `/${kept.join("/")}/` : "/(root)";
}

interface Shape {
  key: string;
  sites: Set<string>;
  urls: number;
  unexplained: number;
  own: boolean;
  sample: string;
}

const shapes = new Map<string, Shape>();
let scriptTotal = 0;
let scriptUnexplained = 0;

for (const site of sites) {
  const urls = asArray(site.signals?.scriptSrc).filter((value): value is string => typeof value === "string");
  if (!urls.length) continue;

  const pageHost = (() => {
    try {
      return new URL(site.finalUrl ?? site.url ?? "").host;
    } catch {
      return "";
    }
  })();

  const hosts = urls.map((url) => {
    try {
      return new URL(url).host;
    } catch {
      return "";
    }
  });
  const seen = new Map<string, number>();
  for (const host of hosts) seen.set(host, (seen.get(host) ?? 0) + 1);

  urls.forEach((url, index) => {
    const parsed = (() => {
      try {
        return new URL(url);
      } catch {
        return null;
      }
    })();
    if (!parsed) return;

    const host = hosts[index] ?? "";
    // The page's own host, its registrable domain, or a host that serves at least
    // three of its assets: that is a build on the site, not someone else's widget.
    const own = host === pageHost || registrable(host) === registrable(pageHost) || (seen.get(host) ?? 0) >= 3;
    const explained = scriptPatterns.some((pattern) => pattern.test(url));
    const key = shapeOf(parsed.pathname);
    const entry = shapes.get(key) ?? { key, sites: new Set<string>(), urls: 0, unexplained: 0, own: false, sample: "" };

    entry.sites.add(host || "unknown");
    entry.urls += 1;
    if (!explained) {
      entry.unexplained += 1;
      if (!entry.sample) entry.sample = url;
      if (own) entry.own = true;
    }
    scriptTotal += 1;
    if (!explained) scriptUnexplained += 1;
    shapes.set(key, entry);
  });
}

const pathGaps = [...shapes.values()].filter((shape) => shape.unexplained > 0).sort((a, b) => b.unexplained - a.unexplained || a.key.localeCompare(b.key));

/**
 * `/js/` or `/(root)` is every second site: a rule built on it would fire on
 * anything. Only a layout a specific build tool produces is evidence.
 */
const GENERIC_DIRS = new Set(["root", "js", "scripts", "static", "assets", "lib", "libs", "dist", "build", "cdn", "common", "vendor", "modules"]);

function isSpecific(key: string): boolean {
  const segments = key.split("/").filter(Boolean);
  if (segments.length >= 2) return true;
  return segments.length === 1 && !GENERIC_DIRS.has(segments[0]!.toLowerCase());
}

const usablePaths = pathGaps.filter((shape) => isSpecific(shape.key));
const genericPaths = pathGaps.filter((shape) => !isSpecific(shape.key));

/** What a bundler runtime writes into the page; each one names its build tool. */
const MARKERS = [
  "webpackchunk",
  "__webpack_require__",
  "parcelrequire",
  "__rollup",
  "turbopack",
  "__vite__",
  "vite/modulepreload",
  "__next_data__",
  "__nuxt",
  "_app/immutable",
  "__sveltekit",
  "__remixcontext",
  "__astro",
  "__vitepress",
  "__docusaurus",
  "__gatsby",
  "__apollo_state__",
  "__initial_state__",
  "ng-version",
  "esbuild",
];

const markers: { name: string; sites: number; covered: boolean }[] = [];
for (const marker of MARKERS) {
  let count = 0;
  for (const site of sites) {
    const text = asArray(site.signals?.scripts)
      .filter((value): value is string => typeof value === "string")
      .join("\n")
      .toLowerCase();
    if (text.includes(marker)) count += 1;
  }
  if (!count) continue;
  markers.push({ name: marker, sites: count, covered: lowerRules.some((rule) => rule.includes(marker)) });
}
markers.sort((a, b) => b.sites - a.sites);
const uncoveredMarkers = markers.filter((marker) => !marker.covered);

function table(rows: string[][], empty: string): string {
  if (!rows.length) return empty;
  const [head = [], ...body] = rows;
  return [`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...body.map((row) => `| ${row.join(" | ")} |`)].join("\n");
}

const escapeCell = (value: string): string => value.replace(/\|/g, "\\|").replace(/`/g, "'");

const report = `# Unexplained signals

Generated: ${new Date().toISOString()}
Snapshots: ${snapshotPath.split(/[\\/]/).slice(-3).join("/")}${snapshots.capturedAt ? ` (captured ${snapshots.capturedAt})` : ""}
Sites: ${sites.length} · response headers no rule reads: ${headerGaps.length} · cookies no rule reads: ${cookieGaps.length} · script paths no rule reads: ${pathGaps.length} · build markers no rule reads: ${uncoveredMarkers.length}

A technology reaches a page in one of three shapes, and the library has to name all three:
a package loaded from a public CDN, build output the site serves itself, and a server or a
platform that only leaves a trace in the response. The registry can prove the first. The
second and the third only exist on real pages, which is what this file is for.

A header, a cookie or a script path that no rule mentions is where coverage goes missing.
Pick an entry, confirm it on the site, then write a \`headers\`, \`cookies\`, \`scriptSrc\` or
\`scripts\` rule with that value as the pattern. Do not write a rule from the name alone — a
header name that appears on one host may be that host's own invention.

## Response headers

${table(
  [["Header", "Sites", "Sample value", "Hosts"], ...headerGaps.map((gap) => [`\`${gap.name}\``, String(gap.sites), escapeCell(gap.sample) || "_(empty)_", gap.hosts.join(", ")])],
  "_Every observed response header is explained by an existing rule._",
)}

## Cookies

${table([["Cookie", "Sites", "Hosts"], ...cookieGaps.map((gap) => [`\`${gap.name}\``, String(gap.sites), gap.hosts.join(", ")])], "_Every observed cookie is explained by an existing rule._")}

## Script paths

${scriptUnexplained} of ${scriptTotal} script URLs on these sites match no \`scriptSrc\` rule. A page
that compiles its own bundle never touches jsDelivr, so a CDN-path rule cannot see it; what it
leaves is a directory layout (\`/_next/static/chunks/\`, \`/assets/\`, \`/static/js/\`) and a hashed
filename. Write the rule against the layout, not against a package name — a path that only this
build tool produces is the same strength of evidence a CDN path gives.

${table(
  [
    ["Directory", "Unread URLs", "All URLs", "Own assets", "Example"],
    ...usablePaths.map((shape) => [
      `\`${shape.key}\``,
      String(shape.unexplained),
      String(shape.urls),
      shape.own ? "yes" : "no",
      `\`${escapeCell(shape.sample.replace(/^https?:\/\//, "").slice(0, 96))}\``,
    ]),
  ],
  "_Every observed script path is explained by an existing rule._",
)}

The directories below are too generic to carry a rule — a pattern for \`/js/\` would fire on
half the web. They are listed only so the count above is not mistaken for a to-do list:
${genericPaths.length ? genericPaths.map((shape) => `\`${shape.key}\` (${shape.unexplained})`).join(", ") : "_none_"}.

A directory can stay unread while the technology is already detected through another signal.
That is not double coverage: the path rule earns its place only when a site exposes nothing
else — a Slack build under \`/bv1-13-br/\` or a Salesforce asset under \`/digital/@sfdc-www/\`
is often the only evidence a scan can pull from a static file.

## Build markers

Bundler runtimes announce themselves in inline script text, even when every file is
first-party: \`webpackChunk\` on a webpack build, \`__vite__\` on Vite, \`_app/immutable\` on
SvelteKit. A marker that appears on several sites and that no rule reads is a cheap, precise
\`scripts\` rule.

${table(
  [["Marker", "Sites", "In the library"], ...markers.map((marker) => [`\`${marker.name}\``, String(marker.sites), marker.covered ? "yes" : "**no**"])],
  "_No build marker was observed in the snapshots._",
)}
`;

writeFileSync(reportPath, report);

console.log(`sites       ${sites.length}`);
console.log(`headers     ${headerGaps.length} unread of ${declaredHeaders.size} declared keys`);
for (const gap of headerGaps.slice(0, 12)) console.log(`  ${String(gap.sites).padStart(3)} sites  ${gap.name.padEnd(32)} ${gap.sample.slice(0, 40)}`);
console.log(`cookies     ${cookieGaps.length} unread of ${declaredCookies.size} declared keys`);
for (const gap of cookieGaps.slice(0, 12)) console.log(`  ${String(gap.sites).padStart(3)} sites  ${gap.name}`);
console.log(`script paths ${scriptUnexplained} unread of ${scriptTotal} URLs across ${pathGaps.length} directories`);
for (const shape of pathGaps.slice(0, 12)) console.log(`  ${String(shape.unexplained).padStart(3)} unread  ${shape.key.padEnd(28)} ${shape.own ? "own" : "third-party"}`);
console.log(`markers     ${uncoveredMarkers.length} unread of ${markers.length} observed`);
for (const marker of uncoveredMarkers.slice(0, 12)) console.log(`  ${String(marker.sites).padStart(3)} sites  ${marker.name}`);
console.log(`written     ${reportPath}`);
