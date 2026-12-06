// The signature library manifest: which shards exist and the order they are
// merged in. The first definition of a name wins, so a new shard must be added
// to `sections` or its rules never load.
//
// Shards are plain data — one JSON file per domain, no logic — so they stay
// reviewable and diffable on their own.
import apps from "./apps.json";
import cmsPlugins from "./cms-plugins.json";
import frontend from "./frontend.json";
import frontend2 from "./frontend2.json";
import frontendCn from "./frontend-cn.json";
import frontendLongtail from "./frontend-longtail.json";
import growth from "./growth.json";
import infra2 from "./infra2.json";
import libs2 from "./libs2.json";
import media from "./media.json";
import observedAdditions from "./observed-additions.json";
import ops from "./ops.json";
import platforms from "./platforms.json";
import security from "./security.json";
import servers from "./servers.json";
import servers2 from "./servers2.json";
import services from "./services.json";
import type { TechnologyDefinition } from "@/engine/types";

export interface SignatureSection {
  categories?: Record<string, { name: string; priority: number }>;
  technologies: TechnologyDefinition[];
}

export const sections = [
  frontend,
  frontend2,
  libs2,
  platforms,
  servers,
  servers2,
  infra2,
  media,
  security,
  apps,
  ops,
  services,
  growth,
  cmsPlugins,
  frontendLongtail,
  frontendCn,
  observedAdditions,
] as SignatureSection[];