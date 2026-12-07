// Turn the raw live audit into a readable difference report.
// Reads docs/live-audit-raw.json and writes docs/live-audit-report.md plus
// docs/live-audit-diff.json. No network access, no rule imports.
// Run: pnpm audit:analyze
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { keysFor as aliasKeys } from "./aliases.ts";
import type { AuditDetection, AuditFile } from "./lib/audit.ts";
import { detectionsOf } from "./lib/audit.ts";
import type { DiffReport, DiffSiteRow, DiffVersionRow, VersionKind } from "./lib/reports.ts";
import { jsonText, readJson } from "./lib/json.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
// Usage: node scripts/audit-analysis.ts [--in docs/live-audit-raw.json] [--suffix ""]
const args = process.argv.slice(2);
const argValue = (flag: string, fallback: string): string => {
  const at = args.indexOf(flag);
  return at >= 0 && args[at + 1] !== undefined ? args[at + 1] : fallback;
};
const rawPath = join(ROOT, argValue("--in", "docs/live-audit-raw.json"));
const suffix = argValue("--suffix", "");
const mdPath = join(ROOT, `docs/live-audit-report${suffix}.md`);
const jsonPath = join(ROOT, `docs/live-audit-diff${suffix}.json`);

const raw = readJson<AuditFile>(rawPath);
const records = raw.records ?? [];
const valid = records.filter((r) => r.ok);

// Normalise names so "Vue.js" and "Vue.js" match, and tolerate punctuation.
const norm = (s: string): string =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

function keysFor(name: string): string[] {
  return aliasKeys(name);
}
function setsFor(list: AuditDetection[]): Set<string> {
  const set = new Set<string>();
  for (const d of list) for (const k of keysFor(d.name)) set.add(k);
  return set;
}

const byName = (list: AuditDetection[]): Map<string, AuditDetection> => new Map(list.map((d) => [norm(d.name), d]));

const slOnlyCount = new Map<string, number>();
const waOnlyCount = new Map<string, number>();
const versionRows: DiffVersionRow[] = [];
const slOnlySites = new Map<string, string[]>();
const waOnlySites = new Map<string, string[]>();
const slOnlySignals = new Map<string, number>();
const perSite: DiffSiteRow[] = [];

for (const r of valid) {
  const sl = detectionsOf(r.stacklens);
  const wa = detectionsOf(r.wappalyzer);
  const slSet = setsFor(sl);
  const waSet = setsFor(wa);
  const slMap = byName(sl);
  const waMap = byName(wa);

  const onlySl = sl.filter((d) => !waSet.has(norm(d.name)) && !keysFor(d.name).some((k) => waSet.has(k)));
  const onlyWa = wa.filter((d) => !slSet.has(norm(d.name)) && !keysFor(d.name).some((k) => slSet.has(k)));

  for (const d of onlySl) {
    slOnlyCount.set(d.name, (slOnlyCount.get(d.name) || 0) + 1);
    const sites = slOnlySites.get(d.name) ?? [];
    sites.push(r.url);
    slOnlySites.set(d.name, sites);
    // Which channel produced the suspicion? Only available in runs whose
    // detections carry `signals`.
    for (const signal of d.signals || []) {
      const key = `${d.name}\u0000${signal.split(":")[0]}`;
      slOnlySignals.set(key, (slOnlySignals.get(key) || 0) + 1);
    }
  }
  for (const d of onlyWa) {
    waOnlyCount.set(d.name, (waOnlyCount.get(d.name) || 0) + 1);
    const sites = waOnlySites.get(d.name) ?? [];
    sites.push(r.url);
    waOnlySites.set(d.name, sites);
  }

  // Version comparison for technologies both report.
  for (const [key, slDet] of slMap) {
    const waDet = waMap.get(key);
    if (!waDet) continue;
    if (slDet.version && waDet.version && slDet.version !== waDet.version) {
      versionRows.push({ url: r.url, name: slDet.name, stacklens: slDet.version, wappalyzer: waDet.version, kind: "differ" });
    } else if (!slDet.version && waDet.version) {
      versionRows.push({ url: r.url, name: slDet.name, stacklens: "", wappalyzer: waDet.version, kind: "sl-missing" });
    } else if (slDet.version && !waDet.version) {
      versionRows.push({ url: r.url, name: slDet.name, stacklens: slDet.version, wappalyzer: "", kind: "wa-missing" });
    }
  }

  perSite.push({
    url: r.url,
    category: r.category,
    loaded: r.loaded,
    sl: sl.length,
    wa: wa.length,
    onlySl: onlySl.map((d) => d.name),
    onlyWa: onlyWa.map((d) => d.name),
    versionConflicts: versionRows.filter((v) => v.url === r.url).length,
  });
}

const sortCount = (map: Map<string, number>): [string, number][] => [...map.entries()].sort((a, b) => b[1] - a[1]);
const top = <T>(entries: T[], n: number): T[] => entries.slice(0, n);

const s = raw.summary ?? {};
const lines: string[] = [];
lines.push("# StackLens 真实站点验收报告", "");
lines.push(`生成时间：${new Date().toISOString()}`, "");
lines.push("## 运行概况", "");
lines.push("| 指标 | 数值 |", "| --- | --- |");
lines.push(`| 测试站点 | ${records.length} |`);
lines.push(`| 有效结果 | ${valid.length} |`);
lines.push(`| 无效/失败 | ${records.length - valid.length} |`);
lines.push(`| 页面加载超时（仍取得结果） | ${records.filter((r) => r.loadTimedOut && r.ok).length} |`);
lines.push(`| StackLens 检出总数 | ${s.stacklensDetections ?? "-"} |`);
lines.push(`| Wappalyzer 检出总数 | ${s.wappalyzerDetections ?? "-"} |`);
lines.push(`| StackLens 每站平均 | ${s.avgStacklensPerSite ?? "-"} |`);
lines.push(`| Wappalyzer 每站平均 | ${s.avgWappalyzerPerSite ?? "-"} |`);
lines.push(`| 双方共有技术（去重） | ${s.sharedTechnologies ?? "-"} |`);
lines.push(`| StackLens 独有（去重） | ${s.stacklensOnly ?? "-"} |`);
lines.push(`| Wappalyzer 独有（去重） | ${s.wappalyzerOnly ?? "-"} |`);
lines.push(`| StackLens 带版本检出 | ${s.stacklensVersioned ?? "-"} |`);
lines.push(`| Wappalyzer 带版本检出 | ${s.wappalyzerVersioned ?? "-"} |`);
lines.push("");

// Detection cost reported by the extension itself (signal collection + match).
const elapsed = valid
  .map((r) => r.stacklens?.elapsed)
  .filter((n): n is number => typeof n === "number")
  .sort((a, b) => a - b);
const pct = (p: number): number => (elapsed.length ? (elapsed[Math.min(elapsed.length - 1, Math.floor((elapsed.length - 1) * p))] ?? 0) : 0);
lines.push("## 检测耗时（StackLens 自身 elapsed）", "");
lines.push("| 指标 | 毫秒 |", "| --- | --- |");
lines.push(`| 样本数 | ${elapsed.length} |`);
lines.push(`| 最小 | ${elapsed[0] ?? "-"} |`);
lines.push(`| 中位数 | ${pct(0.5)} |`);
lines.push(`| P90 | ${pct(0.9)} |`);
lines.push(`| P99 | ${pct(0.99)} |`);
lines.push(`| 最大 | ${elapsed[elapsed.length - 1] ?? "-"} |`);
lines.push(`| 页面加载 20 秒内未完成（仍取到结果） | ${records.filter((r) => r.loadTimedOut && r.ok).length} |`);
lines.push("");

lines.push("## Wappalyzer 有、StackLens 无（按出现站点数排序）", "");
lines.push("这些是漏报候选。逐项原因需要结合页面证据判断，不能一律加正则。", "");
lines.push("| 技术 | 站点数 | 示例站点 |", "| --- | --- | --- |");
for (const [name, count] of top(sortCount(waOnlyCount), 60)) {
  const sites = (waOnlySites.get(name) ?? []).slice(0, 3).join(", ");
  lines.push(`| ${name} | ${count} | ${sites} |`);
}
lines.push("");

lines.push("## StackLens 有、Wappalyzer 无（按出现站点数排序）", "");
lines.push("这些是误报嫌疑，也可能是 Wappalyzer 规则库更保守。需要逐个核对页面证据。", "");
const signalFor = (name: string): string => {
  const parts: string[] = [];
  for (const [key, count] of slOnlySignals) {
    const [owner, channel] = key.split("\u0000");
    if (owner === name) parts.push(`${channel}×${count}`);
  }
  return parts.sort().join(" ");
};
lines.push("| 技术 | 站点数 | 命中通道 | 示例站点 |", "| --- | --- | --- | --- |");
for (const [name, count] of top(sortCount(slOnlyCount), 40)) {
  const sites = (slOnlySites.get(name) ?? []).slice(0, 2).join(", ");
  lines.push(`| ${name} | ${count} | ${signalFor(name) || "—"} | ${sites} |`);
}
lines.push("");

lines.push("## 版本识别差异", "");
lines.push(`共 ${versionRows.length} 条。`, "");
const kindLabel: Record<VersionKind, string> = { differ: "版本不同", "sl-missing": "StackLens 无版本", "wa-missing": "Wappalyzer 无版本" };
lines.push("| 站点 | 技术 | StackLens | Wappalyzer | 类型 |", "| --- | --- | --- | --- | --- |");
for (const v of versionRows.slice(0, 120)) {
  lines.push(`| ${v.url} | ${v.name} | ${v.stacklens || "—"} | ${v.wappalyzer || "—"} | ${kindLabel[v.kind] || v.kind} |`);
}
if (versionRows.length > 120) lines.push(`| … | 其余 ${versionRows.length - 120} 条见 JSON | | | |`);
lines.push("");

lines.push("## 逐站明细", "");
lines.push("| 站点 | 类别 | 加载 | SL | WA | StackLens 独有 | Wappalyzer 独有 |", "| --- | --- | --- | --- | --- | --- | --- |");
for (const p of perSite) {
  lines.push(`| ${p.url} | ${String(p.category)} | ${p.loaded ? "complete" : "timeout"} | ${p.sl} | ${p.wa} | ${p.onlySl.slice(0, 4).join(", ") || "—"} | ${p.onlyWa.slice(0, 4).join(", ") || "—"} |`);
}
lines.push("");

lines.push("## 失败与无效记录", "");
const failed = records.filter((r) => !r.ok);
if (!failed.length) lines.push("无。");
else {
  lines.push("| 站点 | 错误 | 备注 |", "| --- | --- | --- |");
  for (const f of failed) lines.push(`| ${f.url} | ${f.error || f.stacklens?.error || f.wappalyzer?.error || "unknown"} | ${f.loaded ? "已加载" : "未完成加载"} |`);
}
lines.push("");

writeFileSync(mdPath, lines.join("\n"), "utf8");
writeFileSync(
  jsonPath,
  jsonText({
    generatedAt: new Date().toISOString(),
    summary: s,
    waOnly: sortCount(waOnlyCount).map(([name, count]) => ({ name, count, sites: waOnlySites.get(name) ?? [] })),
    slOnly: sortCount(slOnlyCount).map(([name, count]) => ({ name, count, sites: slOnlySites.get(name) ?? [] })),
    versionRows,
    perSite,
  } satisfies DiffReport),
  "utf8",
);

console.log(`wrote ${mdPath}`);
console.log(`valid ${valid.length}/${records.length}; wa-only ${waOnlyCount.size}; sl-only ${slOnlyCount.size}; version rows ${versionRows.length}`);
