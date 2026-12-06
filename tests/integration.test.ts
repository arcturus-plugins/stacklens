// Reproducible page-signal fixtures for common stacks. Imported by engine.test.ts
// so the same test runner covers unit and integration cases.
import { analyze } from "@/engine";
import { loadDatabase } from "@/engine";
import type { Database, Detection, PageSignals } from "@/engine";
import pages from "./fixtures/pages.json";

type Expect = (name: string, condition: boolean, detail?: string) => void;
type ExpectVersion = (title: string, detections: Detection[], tech: string, version: string) => void;

const fixtures = pages as unknown as Record<string, PageSignals>;

const cases: Record<string, { expected: string[]; versions?: Record<string, string> }> = {
  vue: { expected: ["Vue.js"], versions: { "Vue.js": "3.4.29" } },
  react: { expected: ["React"], versions: { React: "18.2.0" } },
  angular: { expected: ["Angular"], versions: { Angular: "17.3.0" } },
  next: { expected: ["Next.js", "React"] },
  nuxt: { expected: ["Nuxt", "Vue.js"] },
  wordpress: {
    expected: ["WordPress", "PHP", "Nginx"],
    versions: { WordPress: "6.5.2", Nginx: "1.24.0" },
  },
  nginx: { expected: ["Nginx"], versions: { Nginx: "1.24.0" } },
  apache: { expected: ["Apache HTTP Server"], versions: { "Apache HTTP Server": "2.4.57" } },
  "spring-boot": { expected: ["Spring Boot", "Spring"] },
  laravel: { expected: ["Laravel", "PHP"] },
  "cdn-analytics": { expected: ["Vue.js", "Google Analytics"], versions: { "Vue.js": "3.4.29" } },
};

export function runIntegrationChecks(expect: Expect, expectVersion: ExpectVersion) {
  const database: Database = loadDatabase();

  for (const [name, fixture] of Object.entries(fixtures)) {
    const target = cases[name];
    const result = analyze(fixture, database);
    const names = result.map((detection) => detection.name);

    expect(`fixture ${name} exists`, Boolean(target));
    if (!target) continue;

    for (const technology of target.expected) {
      expect(`fixture ${name} detects ${technology}`, names.includes(technology), names.join(", "));
    }

    for (const [technology, version] of Object.entries(target.versions ?? {})) {
      expectVersion(`fixture ${name}`, result, technology, version);
    }
  }
}
