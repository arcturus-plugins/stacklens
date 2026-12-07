// Runs inside the inspected page's main world. Both the globals probe and the
// runtime instance probe only need the page world, so they share one injection:
// one `executeScript` call instead of two. Self-contained by contract: no
// imports and no module scope references.
export interface MainWorldSignals {
  globals: Record<string, string | number | boolean>;
  runtime: Record<string, string>;
}

export function collectMainWorld(chains: string[]): MainWorldSignals {
  const globals: Record<string, string | number | boolean> = {};

  // Walk a dot path, descending into arrays on the way: a version is sometimes
  // stored one level down, inside an array of records. The signature declares
  // that as a plain dotted path; no technology is named in this file.
  const resolvePath = (value: unknown, parts: string[], at: number): unknown => {
    if (at >= parts.length) return value;

    if (Array.isArray(value)) {
      for (const item of value) {
        const found = resolvePath(item, parts, at);
        if (found !== undefined && found !== null) return found;
      }

      return undefined;
    }

    const type = typeof value;
    if (type !== "object" && type !== "function") return undefined;

    const part = parts[at];
    if (part === undefined || !(part in (value as object))) return undefined;

    return resolvePath((value as Record<string, unknown>)[part], parts, at + 1);
  };

  for (const chain of chains) {
    try {
      let value = resolvePath(window, chain.split("."), 0);

      if (value === undefined || value === null || value === false) continue;

      // Version holders are sometimes an array of strings, for example
      // litHtmlVersions: ["3.3.3"].
      if (Array.isArray(value)) value = value.find((item) => typeof item === "string") ?? null;
      if (value === null || value === undefined || value === false) continue;

      globals[chain] = typeof value === "string" || typeof value === "number" ? value : Boolean(value);
    } catch {
      // Cross-origin or throwing getters are ignored.
    }
  }

  // Runtime versions live on a DOM node rather than on `window`, so they cannot
  // be a window path in the signature database. They are still a table: one row
  // per technology, each row a list of candidate property paths. A new runtime
  // probe is a row here, not a new function.
  const probes: Array<{ key: string; paths: string[][] }> = [
    {
      key: "vue",
      paths: [
        ["__vue_app__", "version"],
        ["__vue__", "$root", "$options", "_base", "version"],
      ],
    },
  ];

  const readFrom = (node: object, paths: string[][]): string => {
    for (const path of paths) {
      const value = resolvePath(node, path, 0);
      if (typeof value === "string" && value) return value;
    }

    return "";
  };

  const runtime: Record<string, string> = {};
  const pending = new Set(probes.map((probe) => probe.key));

  // Usual mount points first; the deep walk is the expensive fallback for sites
  // that mount somewhere unexpected.
  for (const selector of ["#app", "#root", "[data-v-app]"]) {
    if (!pending.size) return { globals, runtime };

    const el = document.querySelector(selector);
    if (!el) continue;

    for (const probe of probes) {
      if (!pending.has(probe.key)) continue;

      const version = readFrom(el, probe.paths);
      if (!version) continue;

      runtime[probe.key] = version;
      pending.delete(probe.key);
    }
  }

  if (pending.size) {
    let checked = 0;

    for (const el of Array.from(document.querySelectorAll("*"))) {
      if (++checked > 800) break;

      for (const probe of probes) {
        if (!pending.has(probe.key)) continue;

        const version = readFrom(el, probe.paths);
        if (!version) continue;

        runtime[probe.key] = version;
        pending.delete(probe.key);
      }

      if (!pending.size) break;
    }
  }

  return { globals, runtime };
}
