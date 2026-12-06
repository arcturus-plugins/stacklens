// Brand icons for the detected technologies.
// The map ships gzipped (public/tech-icons.json.gz) and is inflated once with
// the native DecompressionStream, so nothing is fetched from the network.
import { shallowRef } from "vue";

export type TechIconEntry = [path: string, color: string];

export const techIcons = shallowRef<Record<string, TechIconEntry>>({});

let pending: Promise<void> | null = null;

async function read(): Promise<Record<string, TechIconEntry>> {
  const response = await fetch("/tech-icons.json.gz");

  if (!response.ok || !response.body) throw new Error("icon set unavailable");

  const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
  return JSON.parse(await new Response(stream).text()) as Record<string, TechIconEntry>;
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
