// Runs inside the inspected page. Self-contained by contract: no imports, no
// module scope references, no shared helpers — only the function body is sent
// to the page, so anything it touches outside its own body would be missing.
export interface RawPageSignals {
  url: string;
  meta: Record<string, string[]>;
  cookies: Record<string, string[]>;
  scriptSrc: string[];
  styleSrc: string[];
  scripts: string[];
  protocol: string;
  /** Visible text, used by text-based fingerprints. */
  text: string;
  /** CSSOM rule text, one entry per rule. */
  css: string[];
  /** HTML comments, truncated and capped. */
  comments: string[];
  /** Loading state at snapshot time; a second pass is only useful while loading. */
  readyState: string;
}

/** Read everything the page exposes without touching the network. */
export function collectPageSignals(): RawPageSignals {
  // Local constants and helpers keep the injected function self-contained.
  // 30 was too low for heavy pages: their tag-manager and app bootstrap scripts
  // sit past the thirtieth inline block, which made detection vary between runs.
  const MAX_SCRIPTS = 60;
  const MAX_CHARS = 120_000;
  // Lone surrogates cannot be serialized back to the extension.
  const clean = (value: string) => value.replace(/[\uD800-\uDFFF]/g, "");

  const meta: Record<string, string[]> = {};

  for (const node of Array.from(document.querySelectorAll("meta"))) {
    const key = node.getAttribute("name") || node.getAttribute("property");
    if (!key) continue;

    const name = key.toLowerCase();
    const content = node.getAttribute("content") ?? "";
    (meta[name] ??= []).push(clean(content));
  }

  const cookies: Record<string, string[]> = {};

  if (document.cookie) {
    for (const entry of document.cookie.split("; ")) {
      const separator = entry.indexOf("=");
      if (separator < 1) continue;

      const name = entry.slice(0, separator);
      (cookies[name] ??= []).push(clean(entry.slice(separator + 1)));
    }
  }

  const scriptSrc: string[] = [];
  const styleSrc: string[] = [];
  const scripts: string[] = [];
  let inlineChars = 0;

  for (const node of Array.from(document.scripts)) {
    if (node.src) {
      scriptSrc.push(node.src);
      continue;
    }

    const text = node.textContent;
    if (!text || scripts.length >= MAX_SCRIPTS) continue;

    const remaining = MAX_CHARS - inlineChars;
    if (remaining <= 0) break;

    const slice = clean(text).slice(0, remaining);
    scripts.push(slice);
    inlineChars += slice.length;
  }

  for (const node of Array.from(document.querySelectorAll('link[rel~="stylesheet"]'))) {
    const href = node.getAttribute("href");
    if (href) styleSrc.push(new URL(href, location.href).href);
  }

  return {
    url: location.href,
    meta,
    cookies,
    scriptSrc,
    styleSrc,
    scripts,
    protocol: readProtocol(),
    // No signature rule consumes visible text; leaving it empty skips the
    // TreeWalker and the per-node getComputedStyle that came with it.
    text: "",
    css: collectCssRules(),
    comments: collectComments(),
    readyState: document.readyState,
  };

  function collectCssRules(): string[] {
    const rules: string[] = [];
    const LIMIT = 3000;

    for (const sheet of Array.from(document.styleSheets)) {
      try {
        for (const rule of Array.from(sheet.cssRules)) {
          rules.push(rule.cssText.slice(0, 500));
          if (rules.length >= LIMIT) return rules;
        }
      } catch {
        // Cross-origin stylesheets cannot be read; skip them.
      }
    }

    return rules;
  }

  function collectComments(): string[] {
    const result: string[] = [];
    const LIMIT = 40;

    try {
      const walker = document.createTreeWalker(document, NodeFilter.SHOW_COMMENT);
      let node: Node | null;

      while ((node = walker.nextNode()) && result.length < LIMIT) {
        const text = clean(node.textContent ?? "")
          .replace(/\s+/g, " ")
          .trim();
        if (text) result.push(text.slice(0, 500));
      }
    } catch {
      // Some pages deny tree walking; comments are optional evidence.
    }

    return result;
  }

  // The negotiated protocol is only visible to the page itself.
  function readProtocol() {
    try {
      const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
      return entry?.nextHopProtocol ?? "";
    } catch {
      return "";
    }
  }
}
