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
 *   node scripts/merge-audit.ts --out docs/live-audit-raw-after.json a.json b.json
 *   pnpm audit:merge --out <file> a.json b.json
 */
import { writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { AuditFile, AuditRecord } from "./lib/audit.ts";
import { summarize } from "./lib/audit.ts";
import { jsonText, readJson } from "./lib/json.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const argv = process.argv.slice(2);
let out = "";
const inputs: string[] = [];
for (let i = 0; i < argv.length; i += 1) {
  if (argv[i] === "--out") out = argv[(i += 1)] ?? "";
  else inputs.push(argv[i] ?? "");
}
if (!out || !inputs.length) {
  console.error("usage: node scripts/merge-audit.ts --out <file> <input.json...>");
  process.exit(1);
}

const byUrl = new Map<string, AuditRecord>();
let order: string[] = [];
for (const input of inputs) {
  const path = resolve(ROOT, input);
  const data = readJson<AuditFile>(path);
  const part = data.records || [];
  for (const record of part) {
    if (!byUrl.has(record.url)) order.push(record.url);
    // Later inputs win: they were produced by the newer build.
    byUrl.set(record.url, record);
  }
  console.log(`${input}: ${part.length} records`);
}

// Prefer the canonical test-set order when the URL is part of it.
try {
  const sites = readJson<{ sites: { url: string }[] }>(join(ROOT, "tests/sites/live-sites.json")).sites;
  const rank = new Map(sites.map((s, i) => [s.url, i]));
  order = [...byUrl.keys()].sort((a, b) => (rank.get(a) ?? 9999) - (rank.get(b) ?? 9999));
} catch {
  order = [...byUrl.keys()];
}

const records = order.map((url) => byUrl.get(url)).filter((record): record is AuditRecord => record !== undefined);
writeFileSync(resolve(ROOT, out), jsonText({ generatedAt: new Date().toISOString(), summary: summarize(records), records }), "utf8");
console.log(`wrote ${out}: ${records.length} records, ${records.filter((r) => r.ok).length} valid`);
