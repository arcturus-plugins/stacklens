// Runs inside the inspected page. Self-contained by contract: no imports and no
// module scope references, because only the function body reaches the page.
/** Read window properties such as `jQuery.fn.jquery` or `__NEXT_DATA__`. */
export function collectWindowGlobals(chains: string[]): Record<string, string | number | boolean> {
  const found: Record<string, string | number | boolean> = {};

  for (const chain of chains) {
    try {
      let value: unknown = window;

      for (const part of chain.split(".")) {
        const type = typeof value;
        if (type !== "object" && type !== "function") {
          value = undefined;
          break;
        }

        if (!(part in (value as object))) {
          value = undefined;
          break;
        }

        value = (value as Record<string, unknown>)[part];
      }

      if (value === undefined || value === null || value === false) continue;

      // Version holders are often arrays, for example litHtmlVersions.
      if (Array.isArray(value)) value = value.find((item) => typeof item === "string") ?? null;
      if (value === null || value === undefined || value === false) continue;

      found[chain] = typeof value === "string" || typeof value === "number" ? value : Boolean(value);
    } catch {
      // Cross-origin or throwing getters are ignored.
    }
  }

  return found;
}
