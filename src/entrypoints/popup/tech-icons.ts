// Brand icons for the detected technologies.
// The map ships gzipped (public/tech-icons.json.gz) and is inflated once with
// the native DecompressionStream, so nothing is fetched from the network.
// The inflated JSON is kept in localStorage per extension version: the popup
// closes and reopens constantly, and re-inflating 375 KB each time was pure
// startup cost.
import { shallowRef } from "vue";

export type TechIconEntry = [path: string, color: string];

export const techIcons = shallowRef<Record<string, TechIconEntry>>({});

let pending: Promise<void> | null = null;

// The version stamps the cache so a rebuild with new icons is picked up; the
// lookup is optional because the popup also runs before the API resolves.
function storageKey() {
  const runtime = (globalThis as { chrome?: { runtime?: { getManifest?: () => { version?: string } } } }).chrome?.runtime;
  const version = runtime?.getManifest?.()?.version ?? "dev";
  return `stacklens:tech-icons:${version}`;
}

function fromStorage(): Record<string, TechIconEntry> | null {
  try {
    const raw = localStorage.getItem(storageKey());
    return raw ? (JSON.parse(raw) as Record<string, TechIconEntry>) : null;
  } catch {
    return null;
  }
}

async function read(): Promise<Record<string, TechIconEntry>> {
  const cached = fromStorage();
  if (cached) return cached;

  const response = await fetch("/tech-icons.json.gz");

  if (!response.ok || !response.body) throw new Error("icon set unavailable");

  const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
  const text = await new Response(stream).text();
  const icons = JSON.parse(text) as Record<string, TechIconEntry>;

  try {
    localStorage.setItem(storageKey(), text);
  } catch {
    // Quota or a restricted storage area: nothing to do, the map still works.
  }

  return icons;
}

export function loadTechIcons(): Promise<void> {
  pending ??= read()
    .then((icons) => {
      techIcons.value = icons;
    })
    .catch(() => {
      techIcons.value = {};
    });

  return pending;
}
