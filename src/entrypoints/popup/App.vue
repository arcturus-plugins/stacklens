<script setup lang="ts">
// Popup controller. Asks the worker for the active tab's scan, buckets the
// detections by their primary category, and drives scanning | ready | error.
// The popup also follows the browser: switching tabs or navigating the current
// one re-queries the active tab instead of keeping the first result forever.
// Template order: AppHeader → CategoryTabs → TechGroup/TechRow → AppFooter.
import { computed, onMounted, onUnmounted, ref } from "vue";
import { apiNamespace, call } from "@/platform/extension";
import { loadTechIcons } from "./tech-icons";
import type { Detection, ScanError, ScanResult } from "@/engine";
import AppFooter from "./components/AppFooter.vue";
import AppHeader from "./components/AppHeader.vue";
import CategoryTabs from "./components/CategoryTabs.vue";
import StatusPanel from "./components/StatusPanel.vue";
import TechGroup from "./components/TechGroup.vue";

type ViewState = "scanning" | "ready" | "error";

interface TabInfo {
  id?: number;
  url?: string;
}

const state = ref<ViewState>("scanning");
const result = ref<ScanResult | null>(null);
const failure = ref<ScanError | null>(null);
const copied = ref(false);
const signatures = ref<number | null>(null);
const active = ref("all");
const tabId = ref<number | null>(null);

const detections = computed<Detection[]>(() => result.value?.detections ?? []);
const hostname = computed(() => result.value?.hostname || "No active page");
const pageUrl = computed(() => result.value?.url ?? "");
const secure = computed(() => pageUrl.value.startsWith("https://"));
const countLabel = computed(() => (detections.value.length ? `${detections.value.length} found` : "—"));

const status = computed(() => {
  if (state.value === "scanning") return "Scanning page...";
  if (state.value === "error") return "Scan failed";
  return `Scan complete · ${result.value?.elapsed ?? 0} ms`;
});

interface Group {
  id: string;
  name: string;
  items: Detection[];
}

const groups = computed<Group[]>(() => {
  const buckets = new Map<string, Group>();

  for (const detection of detections.value) {
    const primary = detection.categories[0];
    const id = primary?.id ?? "other";
    const name = primary?.name ?? "Other";

    if (!buckets.has(id)) buckets.set(id, { id, name, items: [] });
    buckets.get(id)!.items.push(detection);
  }

  return [...buckets.values()]
    .map((group) => ({
      ...group,
      items: [...group.items].sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .sort((a, b) => b.items.length - a.items.length || a.name.localeCompare(b.name));
});

const categories = computed(() => groups.value.map((group) => ({ id: group.id, name: group.name })));

const visibleGroups = computed(() => (active.value === "all" ? groups.value : groups.value.filter((group) => group.id === active.value)));

const errorTitle = computed(() => (failure.value?.error === "restricted" ? "Page not accessible" : "Scan failed"));

const errorHint = computed(() =>
  failure.value?.error === "restricted"
    ? "Browsers block extensions on internal pages. Open a regular http(s) site and try again."
    : failure.value?.message || "Something went wrong while reading this page.",
);

/**
 * The tab the user is looking at. `currentWindow` is wrong when the popup lives
 * in its own window, so the last focused normal window wins, with the plain
 * last-focused query as the fallback.
 */
async function currentTab(): Promise<TabInfo | null> {
  try {
    const host = await call<{ id?: number }>("windows.getLastFocused", { windowTypes: ["normal"] });
    if (host?.id) {
      const [tab] = await call<TabInfo[]>("tabs.query", { active: true, windowId: host.id });
      if (tab?.id) return tab;
    }
  } catch {
    // Fall through to the last focused window, whatever its type is.
  }

  const [tab] = await call<TabInfo[]>("tabs.query", { active: true, lastFocusedWindow: true }).catch(() => []);
  return tab ?? null;
}

let scanning = false;
let followQueued = false;

async function runScan(force = false) {
  if (scanning) {
    followQueued = true;
    return;
  }

  scanning = true;
  state.value = "scanning";
  failure.value = null;

  try {
    const tab = await currentTab();

    if (!tab?.id) throw new Error("No active tab.");
    tabId.value = tab.id;

    const response = await call<ScanResult | ScanError>("runtime.sendMessage", {
      type: force ? "stacklens:refresh" : "stacklens:scan",
      tabId: tab.id,
    });

    if (!response || "error" in response) {
      failure.value = (response as ScanError) ?? {
        error: "failed",
        message: "Scan failed.",
      };
      result.value = null;
      state.value = "error";
      return;
    }

    result.value = response;
    state.value = "ready";
  } catch (error) {
    failure.value = {
      error: "failed",
      message: error instanceof Error ? error.message : "Scan failed.",
    };
    state.value = "error";
  } finally {
    scanning = false;

    // A tab change that arrived mid-scan must not be lost.
    if (followQueued) {
      followQueued = false;
      void followActiveTab();
    }
  }
}

/** Re-scan when the user switches tabs or navigates the current one. */
async function followActiveTab() {
  if (scanning) {
    followQueued = true;
    return;
  }

  const tab = await currentTab().catch(() => null);
  if (!tab?.id) return;
  if (tab.id === tabId.value && tab.url === result.value?.url) return;

  tabId.value = tab.id;
  await runScan();
}

const disposers: Array<() => void> = [];

function listen(namespace: string, event: string, handler: (...args: any[]) => void) {
  const target = apiNamespace<Record<string, any>>(namespace);
  const source = target?.[event];

  if (typeof source?.addListener !== "function") return;

  source.addListener(handler);
  disposers.push(() => source.removeListener?.(handler));
}

async function copyAll() {
  if (!detections.value.length) return;

  const lines = detections.value.map((item) => (item.version ? `${item.name} ${item.version}` : item.name));

  await navigator.clipboard.writeText(lines.join("\n"));
  copied.value = true;
  window.setTimeout(() => (copied.value = false), 1600);
}

onMounted(async () => {
  void loadTechIcons();

  // A popup stays open while the user browses around it; without these listeners
  // it kept showing whichever tab was active when it opened.
  listen("tabs", "onActivated", () => void followActiveTab());
  listen("tabs", "onUpdated", (_tab: number, change?: { url?: string }) => {
    if (change?.url) void followActiveTab();
  });
  listen("windows", "onFocusChanged", (windowId: number) => {
    if (windowId !== -1) void followActiveTab();
  });
  listen("tabs", "onRemoved", (removed: number) => {
    if (removed !== tabId.value) return;

    tabId.value = null;
    result.value = null;
    void followActiveTab();
  });

  try {
    const meta = await call<{ technologies: number }>("runtime.sendMessage", {
      type: "stacklens:meta",
    });
    signatures.value = meta?.technologies ?? null;
  } catch {
    signatures.value = null;
  }

  await runScan();
});

onUnmounted(() => {
  for (const dispose of disposers.splice(0)) dispose();
});
</script>

<template>
  <div class="flex max-h-150 w-100 flex-col bg-background">
    <AppHeader :scanning="state === 'scanning'" :host="hostname" :secure="secure" :count="countLabel" @rescan="runScan(true)" />

    <CategoryTabs v-model:active="active" :categories="categories" />

    <main class="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-2 pb-5">
      <StatusPanel v-if="state === 'scanning' && !result" variant="loading" />

      <StatusPanel v-else-if="state === 'error'" variant="error" :title="errorTitle" :hint="errorHint" />

      <StatusPanel v-else-if="!detections.length" variant="empty" title="No fingerprints matched" hint="This page exposes nothing recognizable. Try rescanning once it has fully loaded." />

      <template v-else>
        <TechGroup v-for="(group, index) in visibleGroups" :key="`${active}-${group.id}`" :id="group.id" :name="group.name" :items="group.items" :index="index" />
      </template>
    </main>

    <AppFooter :signatures="signatures" :status="status" :copied="copied" :can-copy="detections.length > 0" @copy="copyAll" />
  </div>
</template>
