// Runs inside the inspected page. Self-contained by contract: no imports and no
// module scope references, because only the function body reaches the page.
export interface AssetRequest {
  styles: string[];
  scripts: string[];
}

/**
 * Read the first few kilobytes of same-origin or CORS-enabled assets.
 * Library banners carry the version (`Bootstrap v3.4.1`, `AngularJS v1.3.20`),
 * which is often the only place it exists once a build is minified.
 */
export async function collectAssetHeads(request: AssetRequest): Promise<{ style: string[]; script: string[] }> {
  const LIMIT = 4096;
  const MAX_STYLES = 14;
  const MAX_SCRIPTS = 18;
  // A page that embeds a stalled third-party script used to make the whole scan
  // wait for it: `fetch` had no deadline, so ibm.com and datadoghq.com took
  // 22–31 s while the same pages answered in 1–2 s before. Every request now has
  // its own deadline and the batch shares a hard budget.
  const REQUEST_TIMEOUT = 2500;
  const TOTAL_BUDGET = 5000;
  const deadline = Date.now() + TOTAL_BUDGET;

  async function head(url: string): Promise<string> {
    const remaining = deadline - Date.now();
    if (remaining <= 0) return "";

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(REQUEST_TIMEOUT, remaining));

    try {
      const response = await fetch(url, {
        credentials: "include",
        cache: "force-cache",
        signal: controller.signal,
      });
      if (!response.ok || !response.body) return "";

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let text = "";

      while (text.length < LIMIT) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
      }

      void reader.cancel().catch(() => {});

      return text.slice(0, LIMIT);
    } catch {
      return "";
    } finally {
      clearTimeout(timer);
    }
  }

  async function take(urls: string[], max: number): Promise<string[]> {
    const unique = [...new Set(urls)].filter((url) => /^https?:/i.test(url));
    // Same-origin assets answer fastest and are the ones that carry vendor
    // banners, so they get the budget first.
    const rank = (url: string) => (url.startsWith(location.origin) ? 0 : 1);
    const ordered = unique.slice(0, max).sort((a, b) => rank(a) - rank(b));
    const heads = await Promise.all(ordered.map(head));
    return heads.filter(Boolean);
  }

  const [style, script] = await Promise.all([take(request.styles, MAX_STYLES), take(request.scripts, MAX_SCRIPTS)]);

  return { style, script };
}
