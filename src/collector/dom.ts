// Runs inside the inspected page. Self-contained by contract: no imports and no
// module scope references, because only the function body reaches the page.
export interface DomSnapshot {
  attributes: Record<string, string>;
  properties: Record<string, string | number | boolean>;
  text: string;
}

/**
 * What the database actually reads. The database defines 190 dom rules and only
 * two of them look at an attribute, none at an element property and none at
 * text, so the request names the exceptions instead of snapshotting everything.
 */
export interface DomRequest {
  selectors: string[];
  /** Selector → attribute names that any rule reads. */
  attributes?: Record<string, string[]>;
  /** Selector → element properties that any rule reads. */
  properties?: Record<string, string[]>;
  /** Selectors whose text any rule reads. */
  text?: string[];
}

/** Resolve every selector and keep a small snapshot of each match. */
export function collectDomMatches(request: DomRequest): Record<string, DomSnapshot[]> {
  const matches: Record<string, DomSnapshot[]> = {};
  const MAX_NODES = 20;
  const attributes = request.attributes ?? {};
  const properties = request.properties ?? {};
  const textSelectors = new Set(request.text ?? []);

  for (const selector of request.selectors) {
    let nodes: NodeListOf<Element>;

    try {
      nodes = document.querySelectorAll(selector);
    } catch {
      continue;
    }

    if (!nodes.length) continue;

    const wantedAttributes = attributes[selector] ?? [];
    const wantedProperties = properties[selector] ?? [];
    const wantsText = textSelectors.has(selector);
    const snapshots: DomSnapshot[] = [];

    for (const node of Array.from(nodes).slice(0, MAX_NODES)) {
      const attributeValues: Record<string, string> = {};
      const propertyValues: Record<string, string | number | boolean> = {};

      for (const attribute of wantedAttributes) {
        const value = node.getAttribute(attribute);
        if (value !== null) attributeValues[attribute.toLowerCase()] = value.slice(0, 600);
      }

      for (const property of wantedProperties) {
        // `in` also sees accessors inherited from the element prototype, such
        // as `href` on an anchor; `hasOwnProperty` silently skipped those.
        if (!(property in node)) continue;

        let value: unknown;

        // A getter defined by the page can throw; one bad property must not cost
        // the whole scan its dom signals.
        try {
          value = (node as unknown as Record<string, unknown>)[property];
        } catch {
          continue;
        }

        if (value === undefined || value === null) continue;

        propertyValues[property] = typeof value === "string" || typeof value === "number" ? value : Boolean(value);
      }

      const text = wantsText ? readableText(node).replace(/\s+/g, " ").trim().slice(0, 600) : "";

      snapshots.push({ attributes: attributeValues, properties: propertyValues, text });
    }

    matches[selector] = snapshots;
  }

  return matches;

  /** Text from the subtree, skipping script/style content and never forcing layout. */
  function readableText(root: Element): string {
    const SKIP = ["script", "style", "noscript", "template"];
    if (SKIP.includes(root.localName)) return "";

    let text = "";
    let visited = 0;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node: Node | null;

    // A 600-character budget keeps the walk short even for large containers.
    while ((node = walker.nextNode()) && text.length < 600) {
      if (++visited > 500) break;

      const parent = (node as Text).parentElement;
      if (!parent || SKIP.includes(parent.localName)) continue;

      text += (node as Text).data ?? "";
    }

    return text;
  }
}
