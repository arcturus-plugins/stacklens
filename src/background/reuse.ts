// Whether a cached scan may answer a new request. The URL check is the point:
// a tab that navigated from one site to another kept its previous result for
// the whole TTL, so the popup showed the old page's technologies.
import { RESULT_TTL, type CachedResult } from "./state";

export function reusableResult(cached: CachedResult | undefined, currentUrl: string | null, now = Date.now()): boolean {
  if (!cached || !currentUrl) return false;
  if (cached.url !== currentUrl) return false;
  return now - cached.at < RESULT_TTL;
}
