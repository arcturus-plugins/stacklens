// Development-only upstream watcher. Never used by the extension at runtime.
// Reads nothing local; queries registry.npmjs.org and prints version candidates
// for a human to review. Writes no files.
// Run: pnpm updates
// Queries public package registries and prints version candidates for review.

/** One row of the report: either a version/licence pair or a fetch error. */
interface UpdateResult {
  technology: string;
  package: string;
  version?: string;
  license?: string;
  error?: string;
}

/** [npm package, technology name as the database spells it] */
const packages: [string, string][] = [
  ["vue", "Vue.js"],
  ["react", "React"],
  ["jquery", "jQuery"],
  ["bootstrap", "Bootstrap"],
  ["swiper", "Swiper"],
  ["element-plus", "Element Plus"],
  ["axios", "Axios"],
  ["moment", "Moment.js"],
  ["chart.js", "Chart.js"],
  ["vite", "Vite"],
  ["@datadog/browser-rum", "Datadog RUM"],
  ["grpc-web", "gRPC-Web"],
];

/** Subset of the registry document this script reads. */
interface RegistryLatest {
  version?: string;
  license?: string;
}

const results: UpdateResult[] = [];
for (const [name, technology] of packages) {
  try {
    const response = await fetch(`https://registry.npmjs.org/${encodeURIComponent(name)}/latest`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      results.push({ technology, package: name, error: `HTTP ${response.status}` });
      continue;
    }
    const json = (await response.json()) as RegistryLatest;
    results.push({
      technology,
      package: name,
      version: json.version ?? "",
      license: json.license ?? "",
    });
  } catch (error) {
    results.push({ technology, package: name, error: String(error) });
  }
}

console.log("Upstream version candidates (development only; do not publish without verification):");
for (const item of results) {
  if (item.error) console.log(`  ! ${item.technology}: ${item.error}`);
  else console.log(`  ${item.technology.padEnd(16)} ${item.package}@${item.version}`);
}
console.log("");
console.log("A newer package version is NOT proof that a site runs it. Confirm on a real page before editing rules.");
