// Runs inside the inspected page. Self-contained by contract: no imports and no
// module scope references, because only the function body reaches the page.
export interface DomSnapshot {
  attributes: Record<string, string>;
  properties: Record<string, string | number | boolean>;
  text: string;
}

/** Resolve every selector and keep a small snapshot of each match. */
export function collectDomMatches(selectors: string[], properties: Record<string, string[]> = {}): Record<string, DomSnapshot[]> {
  const matches: Record<string, DomSnapshot[]> = {};
  const MAX_NODES = 20;

  for (const selector of selectors) {
    let nodes: NodeListOf<Element>;

    try {
      nodes = document.querySelectorAll(selector);
    } catch {
      continue;
    }

    if (!nodes.length) continue;

    const wanted = properties[selector] ?? [];
    const snapshots: DomSnapshot[] = [];

    for (const node of Array.from(nodes).slice(0, MAX_NODES)) {
      const attributes: Record<string, string> = {};
      const values: Record<string, string | number | boolean> = {};

      for (const attribute of Array.from(node.attributes)) {
        attributes[attribute.name.toLowerCase()] = attribute.value.slice(0, 600);
      }

      for (const property of wanted) {
        if (!Object.prototype.hasOwnProperty.call(node, property)) continue;

        const value = (node as unknown as Record<string, unknown>)[property];
        if (value === undefined || value === null) continue;

        values[property] = typeof value === "string" || typeof value === "number" ? value : Boolean(value);
      }

      const text = ((node as HTMLElement).innerText || node.textContent || "").replace(/\s+/g, " ").trim().slice(0, 600);

      snapshots.push({ attributes, properties: values, text });
    }

    matches[selector] = snapshots;
  }

  return matches;
}
