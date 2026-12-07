// Cookies: what the document can read plus the full store the extension API
// exposes. Server-set, httpOnly cookies are only in the latter.
import { call } from "@/platform/extension";

export async function readCookies(url: string): Promise<Record<string, string[]>> {
  const result: Record<string, string[]> = {};

  try {
    const cookies = await call<Array<{ name: string; value: string }>>("cookies.getAll", { url });
    for (const cookie of cookies) {
      (result[cookie.name.toLowerCase()] ??= []).push(cookie.value);
    }
  } catch {
    // The cookies permission may be unavailable in a browser build.
  }

  return result;
}

export function mergeCookies(documentCookies: Record<string, string[]>, browserCookies: Record<string, string[]>): Record<string, string[]> {
  const result: Record<string, string[]> = { ...documentCookies };

  for (const [name, values] of Object.entries(browserCookies)) {
    result[name] = values;
    // GA4 uses a random suffix on every property; keep the documented wildcard.
    if (/^_ga_[A-Z0-9]+$/.test(name)) result["_ga_*"] = values;
  }

  return result;
}
