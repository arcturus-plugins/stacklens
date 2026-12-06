// Page-side collectors. Each function is injected with
// `scripting.executeScript`, which serializes the function body only: keep every
// exported function self-contained (no imports, no module scope helpers).
export { collectAssetHeads } from "./assets";
export type { AssetRequest } from "./assets";
export { collectDomMatches } from "./dom";
export type { DomSnapshot } from "./dom";
export { collectWindowGlobals } from "./globals";
export { collectPageSignals } from "./page";
export type { RawPageSignals } from "./page";
export { collectRuntimeVersions } from "./runtime";
