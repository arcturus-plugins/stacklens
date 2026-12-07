// Public surface of the signature engine. Everything outside `src/engine`
// imports from here, so internal modules stay free to move.
export { analyze, collectChains, collectDomAttributes, collectDomProperties, collectDomText, collectSelectors } from "./engine";
export { loadDatabase } from "./database";
export { getIndex } from "./build";
export type { Index } from "./build";
export { MAX_VERSION_LENGTH, normalizeVersion, parseRule, resolveVersion } from "./patterns";
export { ASSET_HOST_MINIMUM, hostOf, isOwnHost, registrableDomain, siteAssetHosts } from "./origins";
export type { RawDetection } from "./matching";
export type {
  Database,
  Detection,
  DomMatch,
  DomRule,
  NormalizedRequirement,
  PageSignals,
  Pattern,
  RawDomRule,
  Requirement,
  RequirementList,
  Rule,
  RuleObject,
  RuleList,
  RuleMap,
  ScanError,
  ScanResult,
  Technology,
  TechnologyDefinition,
  VersionEvidence,
} from "./types";
