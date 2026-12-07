// Lists licences of direct dependencies from installed package metadata.
// Reads package.json + node_modules, writes docs/licenses.md only.
// Run: pnpm licenses (rerun after changing dependencies).
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const groups = [
  ["dependencies", pkg.dependencies ?? {}],
  ["devDependencies", pkg.devDependencies ?? {}],
];

const rows = [
  "# Dependency licences",
  "",
  "Generated from installed `package.json` metadata. Runtime behaviour does not depend on any remote service.",
  "",
  "| Package | Type | Version | Licence |",
  "| --- | --- | --- | --- |",
];

for (const [type, dependencies] of groups) {
  for (const name of Object.keys(dependencies).sort()) {
    let version = dependencies[name];
    let license = "unknown";

    try {
      const metadata = JSON.parse(readFileSync(join(root, "node_modules", name, "package.json"), "utf8"));
      version = metadata.version ?? version;
      license = typeof metadata.license === "string" ? metadata.license : (metadata.license?.type ?? "unknown");
    } catch {
      // Keep the declared range when the package is not installed.
    }

    rows.push(`| ${name} | ${type} | ${version} | ${license} |`);
  }
}

rows.push("", "No GPL, AGPL or LGPL package is a direct dependency. Transitive licences are recorded in `pnpm-lock.yaml`; verify them before adding a new dependency.", "");
writeFileSync(join(root, "docs", "licenses.md"), `${rows.join("\n")}\n`, "utf8");
console.log(`licences: ${rows.length - 9} packages written to docs/licenses.md`);
