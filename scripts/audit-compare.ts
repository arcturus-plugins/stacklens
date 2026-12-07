// Compare two live audit runs (before / after a rule fix) on the same site list.
// Output is derived only from the two audit JSON files, so every number in the
// report is traceable to a real run.
//
// Run: pnpm audit:compare → docs/live-audit<suffix>.md and the matching JSON.
//
// Usage: node scripts/audit-compare.ts [--before docs/live-audit-raw.json]
//                                      [--after docs/live-audit-raw-after.json]
//                                      [--suffix -compare]
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AuditFile, AuditRecord } from "./lib/audit.ts";
import { detectionsOf } from "./lib/audit.ts";
import { jsonText, readJson } from "./lib/json.ts";
import type { CompareReport, MoveRow } from "./lib/reports.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const argValue = (flag: string, fallback: string): string => {
  const at = args.indexOf(flag);
  return at >= 0 && args[at + 1] !== undefined ? args[at + 1] : fallback;
};

const beforePath = join(ROOT, argValue("--before", "docs/live-audit-raw.json"));
const afterPath = join(ROOT, argValue("--after", "docs/live-audit-raw-after.json"));
const suffix = argValue("--suffix", "-compare");

type Side = "stacklens" | "wappalyzer";
type MoveKind = "fixed" | "broken" | "added" | "removed";

/** One loaded audit file plus the lookup the comparison needs. */
interface Run {
  raw: AuditFile;
  records: AuditRecord[];
  byUrl: Map<string, AuditRecord>;
}

const norm = (s: string): string =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const load = (path: string): Run => {
  const raw = readJson<AuditFile>(path);
  const records = (raw.records || []).filter((r) => r.ok);
  return { raw, records, byUrl: new Map(records.map((r) => [r.url, r])) };
};

const before = load(beforePath);
const after = load(afterPath);

const names = (record: AuditRecord | undefined, side: Side): Set<string> => new Set((record ? detectionsOf(record[side]) : []).map((d) => norm(d.name)));
const listNames = (record: AuditRecord | undefined, side: Side): string[] => (record ? detectionsOf(record[side]) : []).map((d) => d.name);

const sharedUrls = [...before.byUrl.keys()].filter((url) => after.byUrl.has(url));

function totals(run: Run): { valid: number; slTotal: number; waTotal: number; slAvg: number; waAvg: number; slElapsedAvg: number } {
  const sl = run.records.reduce((n, r) => n + detectionsOf(r.stacklens).length, 0);
  const wa = run.records.reduce((n, r) => n + detectionsOf(r.wappalyzer).length, 0);
  const elapsed = run.records.map((r) => r.stacklens?.elapsed).filter((n): n is number => typeof n === "number");
  return {
    valid: run.records.length,
    slTotal: sl,
    waTotal: wa,
    slAvg: run.records.length ? sl / run.records.length : 0,
    waAvg: run.records.length ? wa / run.records.length : 0,
    slElapsedAvg: elapsed.length ? elapsed.reduce((a, b) => a + b, 0) / elapsed.length : 0,
  };
}

// Per-technology, per-site movement across the overlapping URL set.
const moves = new Map<string, MoveRow>();
function note(key: string, display: string, kind: MoveKind): void {
  const entry = moves.get(key) ?? { name: display, fixed: 0, broken: 0, added: 0, removed: 0 };
  entry[kind] += 1;
  moves.set(key, entry);
}

for (const url of sharedUrls) {
  const b = before.byUrl.get(url);
  const a = after.byUrl.get(url);
  const bWa = new Set(listNames(b, "wappalyzer").map(norm));
  const aWa = new Set(listNames(a, "wappalyzer").map(norm));
  const bSl = names(b, "stacklens");
  const aSl = names(a, "stacklens");
  // Display names come from both runs: a technology that only appears after
  // the fix round would otherwise be listed by its normalised key (`react`).
  const displayWa = new Map([...listNames(b, "wappalyzer"), ...listNames(a, "wappalyzer")].map((n) => [norm(n), n]));
  const displaySl = new Map([...listNames(b, "stacklens"), ...listNames(a, "stacklens")].map((n) => [norm(n), n]));

  for (const key of bWa) {
    if (!bSl.has(key) && aSl.has(key)) note(key, displayWa.get(key) ?? key, "fixed");
    if (bSl.has(key) && !aSl.has(key)) note(key, displaySl.get(key) ?? key, "broken");
  }
  // Detections that only StackLens produced, before vs after the fix round.
  for (const key of aSl) if (!aWa.has(key) && !bSl.has(key)) note(key, displaySl.get(key) ?? key, "added");
  for (const key of bSl) if (!aWa.has(key) && !aSl.has(key)) note(key, displaySl.get(key) ?? key, "removed");
}

const beforeTotals = totals(before);
const afterTotals = totals(after);
const sharedBefore = sharedUrls.reduce((n, url) => n + detectionsOf(before.byUrl.get(url)?.stacklens).length, 0);
const sharedAfter = sharedUrls.reduce((n, url) => n + detectionsOf(after.byUrl.get(url)?.stacklens).length, 0);

const rows = [...moves.values()].sort((a, b) => b.fixed + b.added + b.broken + b.removed - (a.fixed + a.added + a.broken + a.removed));

const lines = [
  "# StackLens 修复前后实站对比",
  "",
  `- 修复前数据：\`${beforePath.replace(`${ROOT}/`, "")}\``,
  `- 修复后数据：\`${afterPath.replace(`${ROOT}/`, "")}\``,
  `- 两次运行共同的站点：${sharedUrls.length}`,
  "",
  "## 总体",
  "",
  "| 指标 | 修复前 | 修复后 |",
  "| --- | --- | --- |",
  `| 有效站点 | ${beforeTotals.valid} | ${afterTotals.valid} |`,
  `| StackLens 检测总数 | ${beforeTotals.slTotal} | ${afterTotals.slTotal} |`,
  `| 平均每站检测数 | ${beforeTotals.slAvg.toFixed(2)} | ${afterTotals.slAvg.toFixed(2)} |`,
  `| Wappalyzer 检测总数 | ${beforeTotals.waTotal} | ${afterTotals.waTotal} |`,
  `| 共同站点上的检测数 | ${sharedBefore} | ${sharedAfter} |`,
  `| 页内扫描耗时均值 | ${beforeTotals.slElapsedAvg.toFixed(0)} ms | ${afterTotals.slElapsedAvg.toFixed(0)} ms |`,
  "",
  "## 因修复而新增识别（Wappalyzer 有 → 我们也识别）",
  "",
];

const fixedRows = rows.filter((r) => r.fixed > 0);
if (fixedRows.length) {
  lines.push("| 技术 | 修复的站点数 |", "| --- | --- |");
  for (const row of fixedRows) lines.push(`| ${row.name} | ${row.fixed} |`);
} else {
  lines.push("本次运行没有出现“之前漏报、现在识别”的技术。");
}

lines.push("", "## 因修复而消失的误报（只有我们识别 → 不再识别）", "");
const removedRows = rows.filter((r) => r.removed > 0);
if (removedRows.length) {
  lines.push("| 技术 | 消失的站点数 |", "| --- | --- |");
  for (const row of removedRows) lines.push(`| ${row.name} | ${row.removed} |`);
} else {
  lines.push("本次运行没有观察到误报消失。");
}

lines.push("", "## 回归（修复前识别、修复后丢失）", "");
const brokenRows = rows.filter((r) => r.broken > 0);
if (brokenRows.length) {
  lines.push("| 技术 | 丢失站点数 |", "| --- | --- |");
  for (const row of brokenRows) lines.push(`| ${row.name} | ${row.broken} |`);
} else {
  lines.push("没有出现回归。");
}

lines.push("");
const outPath = join(ROOT, `docs/live-audit${suffix}.md`);
writeFileSync(outPath, `${lines.join("\n")}\n`, "utf8");

const jsonPath = join(ROOT, `docs/live-audit${suffix}.json`);
writeFileSync(
  jsonPath,
  jsonText({
    generatedAt: new Date().toISOString(),
    before: beforeTotals,
    after: afterTotals,
    sharedSites: sharedUrls.length,
    sharedDetections: { before: sharedBefore, after: sharedAfter },
    fixed: fixedRows,
    removed: removedRows,
    broken: brokenRows,
  } satisfies CompareReport),
  "utf8",
);

console.log(`wrote ${outPath} and ${jsonPath}`);
console.log(
  `shared sites ${sharedUrls.length}; fixed ${fixedRows.reduce((n, r) => n + r.fixed, 0)}; ` +
    `removed ${removedRows.reduce((n, r) => n + r.removed, 0)}; broken ${brokenRows.reduce((n, r) => n + r.broken, 0)}`,
);
