// Host ownership. A detection is only "the site's stack" if at least one piece
// of evidence came from the document itself; a technology that is only visible
// in somebody else's script file is an embed, not the page's own choice.
//
// The page's own hosts are deliberately generous: an exact host match, the same
// registrable domain, or a host that serves several of the page's own assets
// (bilibili.com loads its bundles from s1.hdslb.com, a different registrable
// domain). Being generous here only ever suppresses a badge; it never invents
// one.

// Two-label public suffixes that would otherwise be mistaken for a site name.
const MULTI_LABEL_SUFFIXES = new Set([
  "co.uk",
  "org.uk",
  "ac.uk",
  "gov.uk",
  "com.cn",
  "net.cn",
  "org.cn",
  "gov.cn",
  "edu.cn",
  "com.tw",
  "com.hk",
  "com.sg",
  "com.au",
  "net.au",
  "org.au",
  "co.jp",
  "ne.jp",
  "or.jp",
  "co.kr",
  "or.kr",
  "com.br",
  "com.mx",
]);

/** A host that serves at least this many of the page's own assets is the site's CDN. */
export const ASSET_HOST_MINIMUM = 3;

export function registrableDomain(host: string): string {
  const labels = host.toLowerCase().split(".").filter(Boolean);
  if (labels.length <= 2) return labels.join(".");

  const lastTwo = labels.slice(-2).join(".");
  return labels.slice(MULTI_LABEL_SUFFIXES.has(lastTwo) ? -3 : -2).join(".");
}

// `new URL` costs 10–40 µs, and this runs once per script URL on every scan
// (300 on a heavy page). A host is everything between `//` and the first `/`,
// `?` or `#`, so it does not need a parser.
const HOST_PATTERN = /^(?:[a-z][a-z0-9+.-]*:)?\/\/([^/?#]+)/i;

/** Absolute or protocol-relative host, or "" for inline and relative values. */
export function hostOf(value: string, _base = ""): string {
  const match = HOST_PATTERN.exec(value);
  if (!match) return "";

  const authority = match[1] ?? "";
  const host = authority.slice(authority.lastIndexOf("@") + 1);

  return host.replace(/:\d*$/, "").toLowerCase();
}

/** Hosts that serve enough of the page's assets to count as the page's own. */
export function siteAssetHosts(sources: string[], base: string): Set<string> {
  const counts = new Map<string, number>();

  for (const source of sources) {
    const host = hostOf(source, base);
    if (host) counts.set(host, (counts.get(host) ?? 0) + 1);
  }

  return new Set([...counts].filter(([, count]) => count >= ASSET_HOST_MINIMUM).map(([host]) => host));
}

/** True when a host belongs to the page's own delivery setup. */
export function isOwnHost(host: string, pageHost: string, assets: Set<string>): boolean {
  if (!host) return true;
  if (host === pageHost) return true;
  if (assets.has(host)) return true;
  if (!pageHost) return false;

  return registrableDomain(host) === registrableDomain(pageHost);
}
