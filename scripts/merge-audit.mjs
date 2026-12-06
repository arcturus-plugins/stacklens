#!/usr/bin/env node
/**
 * Merge several live-audit result files into one complete run.
 *
 * A long audit occasionally dies part way through. Instead of re-running the
 * whole list, this script stitches the finished parts together: later inputs
 * overwrite earlier records for the same URL, the output is re-sorted to match
 * `tests/sites/live-sites.json`, and the summary counters are recomputed with
 * the same formula the audit itself uses.
 *
 *   node scripts/merge-audit.mjs --out docs/live-audit-raw-after.json a.json b.json
 *   pnpm audit:merge --out <file> a.json b.json
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function summarize(records) {
  const valid = records.filter((r) => r.ok);
  const slTotal = valid.reduce((n, r) => n + (r.stacklens?.detections?.length || 0), 0);
  const waTotal = valid.reduce((n, r) => n + (r.wappalyzer?.detections?.length || 0), 0);
  const shared = new Set();
  const onlySl = new Set();
  const onlyWa = new Set();
  for (const r of valid) {
    const a = new Set((r.stacklens?.detections || []).map((d) => d.name));
    const b = new Set((r.wappalyzer?.detections || []).map((d) => d.name));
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
    stacklensVersioned: valid.reduce((n, r) => n + (r.stacklens?.detections || []).filter((d) => d.version).length, 0),
    wappalyzerVersioned: valid.reduce((n, r) => n + (r.wappalyzer?.detections || []).filter((d) => d.version).length, 0),
  };
}

const argv = process.argv.slice(2);
let out = "";
const inputs = [];
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i] === "--out") out = argv[(i += 1)];
  else inputs.push(argv[i]);
}
if (!out || !inputs.length) {
  console.error("usage: node scripts/merge-audit.mjs --out <file> <input.json...>");
  process.exit(1);
}

const byUrl = new Map();
let order = [];
for (const input of inputs) {
  const path = resolve(ROOT, input);
  const data = JSON.parse(readFileSync(path, "utf8"));
  for (const record of data.records || []) {
    if (!byUrl.has(record.url)) order.push(record.url);
    // Later inputs win: they were produced by the newer build.
    byUrl.set(record.url, record);
  }
  console.log(`${input}: ${(data.records || []).length} records`);
}

// Prefer the canonical test-set order when the URL is part of it.
try {
  const sites = JSON.parse(readFileSync(join(ROOT, "tests/sites/live-sites.json"), "utf8")).sites;
  const rank = new Map(sites.map((s, i) => [s.url, i]));
  order = [...byUrl.keys()].sort((a, b) => (rank.has(a) ? rank.get(a) : 9999) - (rank.has(b) ? rank.get(b) : 9999));
} catch {
  order = [...byUrl.keys()];
}

const records = order.map((url) => byUrl.get(url));
writeFileSync(resolve(ROOT, out), `${JSON.stringify({ generatedAt: new Date().toISOString(), summary: summarize(records), records }, null, 2)}\n`, "utf8");
console.log(`wrote ${out}: ${records.length} records, ${records.filter((r) => r.ok).length} valid`);
