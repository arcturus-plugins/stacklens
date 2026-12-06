// Merges the signature shards into one database at module load.
// The shard list lives in `@/signatures`; this file only merges and version-stamps.
import { sections } from "@/signatures";
import type { Database, TechnologyDefinition } from "./types";

const DATABASE_VERSION = "2.4.0";
const DATABASE_UPDATED = "2026-12-06";

const categories: Database["categories"] = {};
const technologies: TechnologyDefinition[] = [];
const known = new Set<string>();

for (const section of sections) {
  for (const [id, category] of Object.entries(section.categories ?? {})) {
    categories[id] ??= category;
  }

  for (const technology of section.technologies) {
    // A technology is defined once; later sections never override earlier rules.
    if (known.has(technology.name)) continue;
    known.add(technology.name);
    technologies.push(technology);
  }
}

const database: Database = {
  meta: {
    name: "StackLens signatures",
    version: DATABASE_VERSION,
    updated: DATABASE_UPDATED,
  },
  categories,
  technologies,
};

export function loadDatabase(): Database {
  return database;
}
