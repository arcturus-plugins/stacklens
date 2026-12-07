// The toolbar badge. Badge writes are extension API calls on every scan, so
// they are skipped when the number has not changed since the last scan.
import { call } from "@/platform/extension";
import { lastBadgeCount } from "./state";

export async function updateBadge(tabId: number, count: number) {
  if (lastBadgeCount.get(tabId) === count) return;
  lastBadgeCount.set(tabId, count);

  await Promise.allSettled([
    call("action.setBadgeBackgroundColor", { tabId, color: "#2563eb" }),
    call("action.setBadgeTextColor", { tabId, color: "#ffffff" }),
    call("action.setBadgeText", { tabId, text: count ? String(count) : "" }),
  ]);
}

export async function clearBadge(tabId: number) {
  lastBadgeCount.delete(tabId);

  try {
    await call("action.setBadgeText", { tabId, text: "" });
  } catch {
    // Ignore tabs that cannot show a badge.
  }
}
