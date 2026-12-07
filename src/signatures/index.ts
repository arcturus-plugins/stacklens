// The signature library manifest: which shards exist and the order they are
// merged in. The first definition of a name wins, so a new shard must be added
// to `sections` or its rules never load.
//
// Shards are plain data, one JSON file per domain under ./data, no logic, so they
// stay reviewable and diffable on their own.
import apps from "./data/apps.json";
import cmsPlugins from "./data/cms-plugins.json";
import discovered from "./data/discovered.json";
import frontend from "./data/frontend.json";
import frontend2 from "./data/frontend2.json";
import frontendCn from "./data/frontend-cn.json";
import frontendLongtail from "./data/frontend-longtail.json";
import growth from "./data/growth.json";
import infra2 from "./data/infra2.json";
import libs2 from "./data/libs2.json";
import media from "./data/media.json";
import observedAdditions from "./data/observed-additions.json";
import ops from "./data/ops.json";
import platforms from "./data/platforms.json";
import security from "./data/security.json";
import servers from "./data/servers.json";
import servers2 from "./data/servers2.json";
import services from "./data/services.json";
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
  // Last on purpose: the monthly discovery pass appends here, and an earlier shard's
  // hand-written rule for the same name always wins over a generated one.
  discovered,
] as SignatureSection[];
