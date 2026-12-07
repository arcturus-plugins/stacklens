// Classify every Wappalyzer-only technology by root cause, using:
//  - whether StackLens has a signature for it,
//  - which signal channel the shipped Wappalyzer extension actually matched,
//  - whether that channel is one StackLens collects.
//
// This reads the audit JSON only. Wappalyzer rule text is never copied; only
// its own reported match type is used to explain a difference.
// Run: pnpm audit:diagnose → docs/live-audit-diagnosis.md and .json.
import { readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { TechnologyDefinition } from "../src/engine/types.ts";
import { keysFor } from "./aliases.ts";
import type { AuditFile, WappalyzerHit } from "./lib/audit.ts";
import type { DiagnosisReport, DiffMissCase, DiagnosisTech, MissCause } from "./lib/reports.ts";
import { detectionsOf } from "./lib/audit.ts";
import { isObject, jsonText, readJson } from "./lib/json.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const argValue = (flag: string, fallback: string): string => {
  const at = args.indexOf(flag);
  return at >= 0 && args[at + 1] !== undefined ? args[at + 1] : fallback;
};
const rawPath = join(ROOT, argValue("--in", "docs/live-audit-raw.json"));
const suffix = argValue("--suffix", "");
const outJson = join(ROOT, `docs/live-audit-diagnosis${suffix}.json`);
const outMd = join(ROOT, `docs/live-audit-diagnosis${suffix}.md`);

const raw = readJson<AuditFile>(rawPath);
const records = (raw.records ?? []).filter((r) => r.ok);

/** A database technology plus the shard file it came from. */
type DbTechnology = TechnologyDefinition & { section: string };

const RULE_CHANNELS = [
  "js",
  "runtime",
  "cookies",
  "headers",
  "meta",
  "scriptSrc",
  "styleSrc",
  "styleText",
  "scriptText",
  "scripts",
  "url",
  "protocol",
  "dom",
  "text",
  "css",
  "xhr",
  "comments",
  "robots",
] as const;

// StackLens database, keyed by normalised name.
const dataDir = join(ROOT, "src", "signatures", "data");
const db = new Map<string, DbTechnology>();
for (const file of readdirSync(dataDir)) {
  if (!file.endsWith(".json")) continue;
  const section = readJson<{ technologies?: TechnologyDefinition[] }>(join(dataDir, file));
  for (const tech of section.technologies || []) {
    const key = String(tech.name)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    db.set(key, { ...tech, section: file });
  }
}
const norm = (s: string): string =>
  String(s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

// Channels StackLens can evaluate.
const SL_CHANNELS = new Set([
  "url",
  "cookies",
  "headers",
  "meta",
  "scriptSrc",
  "styleSrc",
  "styleText",
  "scriptText",
  "scripts",
  "js",
  "runtime",
  "dom",
  "protocol",
  "text",
  "css",
  "xhr",
  "comments",
  "robots",
]);
// Wappalyzer pattern types that StackLens has no collector for.
const UNSUPPORTED = new Set(["dns", "certIssuer", "probe"]);

/** Which signal channels a database entry actually carries rules for. */
const ruleChannels = (tech: TechnologyDefinition): string[] => {
  const keys: string[] = [];
  for (const key of RULE_CHANNELS) {
    const value: unknown = tech[key];
    if (value && (Array.isArray(value) ? value.length : isObject(value) ? Object.keys(value).length : 0)) keys.push(key);
  }
  return keys;
};

const cases: DiffMissCase[] = [];
const byType = new Map<string, number>();
let impliedCount = 0;

for (const r of records) {
  const wa = detectionsOf(r.wappalyzer);
  const rawWa: WappalyzerHit[] = [...(r.wappalyzerRaw?.tab ?? []), ...(r.wappalyzerRaw?.host ?? [])];
  const rawByName = new Map<string, WappalyzerHit>();
  for (const d of rawWa) {
    const k = norm(d.name);
    const existing = rawByName.get(k);
    if (!existing || (d.type && !existing.type)) rawByName.set(k, d);
  }
  const slSet = new Set(detectionsOf(r.stacklens).map((d) => norm(d.name)));
  const slHas = (name: string): boolean => keysFor(name).some((key) => slSet.has(key));

  for (const d of wa) {
    if (slHas(d.name)) continue;
    const rawHit = rawByName.get(norm(d.name));
    const type = rawHit?.type || "";
    if (type) byType.set(type, (byType.get(type) || 0) + 1);

    const dbTech: DbTechnology | null =
      keysFor(d.name)
        .map((key) => db.get(key))
        .find((tech): tech is DbTechnology => tech !== undefined) ?? null;
    let cause: MissCause;
    let detail = "";
    if (!type) {
      cause = "implied-by-wappalyzer";
      impliedCount += 1;
    } else if (!dbTech) {
      cause = "missing-signature";
    } else if (UNSUPPORTED.has(type)) {
      cause = "unsupported-channel";
      detail = type;
    } else if (!SL_CHANNELS.has(type)) {
      cause = "unsupported-channel";
      detail = type;
    } else if (!ruleChannels(dbTech).includes(type)) {
      cause = "rule-lacks-channel";
      detail = `sl:${ruleChannels(dbTech).join("+")} | wa:${type}`;
    } else {
      cause = "pattern-mismatch";
      detail = `wa:${type} "${rawHit?.match || ""}"`;
    }

    cases.push({
      url: r.url,
      category: r.category,
      name: d.name,
      wappalyzerVersion: d.version || "",
      matchedType: type,
      matchedValue: rawHit?.match || "",
      cause,
      detail,
      stacklensChannels: dbTech ? ruleChannels(dbTech) : [],
      stacklensSection: dbTech?.section ?? null,
    });
  }
}

// Aggregate by technology.
interface TechAggregate {
  name: string;
  count: number;
  causes: Map<string, number>;
  types: Map<string, number>;
  examples: string[];
}

const byTech = new Map<string, TechAggregate>();
for (const c of cases) {
  let entry = byTech.get(c.name);
  if (!entry) {
    entry = { name: c.name, count: 0, causes: new Map(), types: new Map(), examples: [] };
    byTech.set(c.name, entry);
  }
  entry.count += 1;
  entry.causes.set(c.cause, (entry.causes.get(c.cause) || 0) + 1);
  if (c.matchedType) entry.types.set(c.matchedType, (entry.types.get(c.matchedType) || 0) + 1);
  if (entry.examples.length < 3) entry.examples.push(c.url);
}

const techRows = [...byTech.values()].sort((a, b) => b.count - a.count);
const causeTotals = new Map<string, number>();
for (const c of cases) causeTotals.set(c.cause, (causeTotals.get(c.cause) || 0) + 1);

const causeLabel: Record<MissCause, string> = {
  "missing-signature": "无签名（数据库里没有这项技术）",
  "rule-lacks-channel": "有签名，但没用上 Wappalyzer 命中的那条通道",
  "pattern-mismatch": "有签名且通道相同，但模式不匹配",
  "unsupported-channel": "StackLens 未采集该通道",
  "implied-by-wappalyzer": "Wappalyzer 由其他技术推断得出（非直接证据）",
};

const typeTotals = [...byType.entries()].sort((a, b) => b[1] - a[1]);

const lines: string[] = [];
lines.push("# 漏报归因报告", "");
lines.push(`数据源：${rawPath}`);
lines.push(`有效站点：${records.length}；漏报条目：${cases.length}`, "");
lines.push("## 归因口径", "");
lines.push("Wappalyzer 的原始检测对象带有命中通道（headers / scripts / js / dom / …）和命中片段。据此把每条漏报归为五类，而不是笼统地“加正则”。");
lines.push("`implied-by-wappalyzer` 表示该技术是 Wappalyzer 通过 `implies` 由其他技术推断出来的，页面上没有直接证据。这类不应算作 StackLens 的检测缺陷。", "");

lines.push("## 归因汇总（按条目）", "");
lines.push("| 原因 | 条目数 |", "| --- | --- |");
for (const [cause, count] of [...causeTotals.entries()].sort((a, b) => b[1] - a[1])) {
  lines.push(`| ${causeLabel[cause as MissCause] || cause} | ${count} |`);
}
lines.push("");

lines.push("## Wappalyzer 命中通道分布", "");
lines.push("这决定补规则应该优先补哪条通道。", "");
lines.push("| 通道 | 漏报条目数 | StackLens 是否采集 |", "| --- | --- | --- |");
for (const [type, count] of typeTotals) {
  lines.push(`| ${type} | ${count} | ${SL_CHANNELS.has(type) ? "是" : "否"} |`);
}
lines.push("");

lines.push("## 漏报技术 Top 50（按出现站点数）", "");
lines.push("| 技术 | 站点数 | 主要原因 | 命中通道 | 示例 |", "| --- | --- | --- | --- | --- |");
for (const t of techRows.slice(0, 50)) {
  const mainCause = [...t.causes.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "";
  const types = [...t.types.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k)
    .join(",");
  lines.push(`| ${t.name} | ${t.count} | ${causeLabel[mainCause as MissCause] || mainCause} | ${types || "—"} | ${t.examples[0]} |`);
}
lines.push("");

lines.push("## 可直接补规则的高价值漏报", "");
lines.push("筛选条件：有直接命中通道、StackLens 没有该技术或缺少该通道、且出现 ≥2 个站点。", "");
lines.push("| 技术 | 站点数 | 原因 | 命中通道 | 命中片段示例 |", "| --- | --- | --- | --- | --- |");
for (const c of cases.filter((x) => x.cause === "missing-signature" || x.cause === "rule-lacks-channel")) {
  const agg = byTech.get(c.name);
  if (!agg || agg.count < 2) continue;
  if (c !== cases.find((x) => x.name === c.name)) continue;
  lines.push(`| ${c.name} | ${agg.count} | ${causeLabel[c.cause]} | ${c.matchedType} | ${String(c.matchedValue).slice(0, 80).replace(/\|/g, "\\|")} |`);
}
lines.push("");

lines.push("## 全部漏报明细（前 300 条）", "");
lines.push("| 站点 | 技术 | 原因 | 通道 | 命中片段 |", "| --- | --- | --- | --- | --- |");
for (const c of cases.slice(0, 300)) {
  lines.push(`| ${c.url} | ${c.name} | ${c.cause} | ${c.matchedType || "—"} | ${String(c.matchedValue).slice(0, 70).replace(/\|/g, "\\|")} |`);
}
if (cases.length > 300) lines.push(`| … | 其余 ${cases.length - 300} 条见 JSON | | | |`);
lines.push("");

writeFileSync(outMd, lines.join("\n"), "utf8");
writeFileSync(
  outJson,
  jsonText({
    generatedAt: new Date().toISOString(),
    validSites: records.length,
    totalMisses: cases.length,
    impliedCount,
    causeTotals: Object.fromEntries(causeTotals),
    typeTotals: Object.fromEntries(typeTotals),
    technologies: techRows.map((t) => ({
      name: t.name,
      count: t.count,
      causes: Object.fromEntries(t.causes),
      types: Object.fromEntries(t.types),
      examples: t.examples,
    })),
    cases,
  } satisfies DiagnosisReport),
  "utf8",
);

console.log(`misses ${cases.length}, implied ${impliedCount}`);
console.log("causes:", JSON.stringify(Object.fromEntries([...causeTotals.entries()].sort((a, b) => b[1] - a[1]))));
console.log("types:", JSON.stringify(Object.fromEntries(typeTotals)));
console.log(`wrote ${outMd} and ${outJson}`);
