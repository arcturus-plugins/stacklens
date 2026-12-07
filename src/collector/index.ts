// Page-side collectors. Each function is injected with
// `scripting.executeScript`, which serializes the function body only: keep every
// exported function self-contained (no imports, no module scope helpers).
export { collectAssetHeads } from "./assets";
export type { AssetRequest } from "./assets";
export { collectDomMatches } from "./dom";
export type { DomRequest, DomSnapshot } from "./dom";
export { collectMainWorld } from "./main";
export type { MainWorldSignals } from "./main";
export { collectPageSignals } from "./page";
export type { RawPageSignals } from "./page";
