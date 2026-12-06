// Category id → icon, plus the monogram fallback used when a technology has no
// brand icon. Unknown categories fall back to `Boxes`.
import {
  Activity,
  BarChart3,
  Blocks,
  Boxes,
  Cloud,
  Code2,
  CreditCard,
  Database,
  FileText,
  Globe,
  Layers,
  Lock,
  Map,
  MessageCircle,
  Palette,
  PenTool,
  Rocket,
  Search,
  Server,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Terminal,
  Video,
  Wrench,
} from "lucide-vue-next";
import type { Component } from "vue";

const ICONS: Record<string, Component> = {
  framework: Layers,
  ui: Blocks,
  "js-library": Code2,
  css: Palette,
  build: Wrench,
  icon: Tag,
  module: Boxes,
  router: Rocket,
  state: Boxes,
  "data-fetching": Activity,
  "micro-frontend": Blocks,
  pwa: Globe,
  cms: FileText,
  ecommerce: ShoppingCart,
  ssg: FileText,
  docs: FileText,
  blog: PenTool,
  forum: MessageCircle,
  server: Server,
  language: Terminal,
  database: Database,
  cdn: Cloud,
  hosting: Cloud,
  paas: Cloud,
  http: Globe,
  cache: Activity,
  analytics: BarChart3,
  monitoring: Activity,
  "tag-manager": Tag,
  marketing: Rocket,
  ads: Tag,
  consent: ShieldCheck,
  chat: MessageCircle,
  support: MessageCircle,
  comments: MessageCircle,
  social: MessageCircle,
  payment: CreditCard,
  auth: Lock,
  security: ShieldCheck,
  waf: ShieldCheck,
  captcha: ShieldCheck,
  search: Search,
  email: MessageCircle,
  crm: Boxes,
  maps: Map,
  gis: Map,
  video: Video,
  live: Video,
  font: PenTool,
  "rich-text": PenTool,
  collab: FileText,
  graphql: Boxes,
  "api-gateway": Globe,
  websocket: Activity,
  "ab-testing": BarChart3,
  erp: Boxes,
  oa: FileText,
  devtools: Terminal,
  "low-code": Blocks,
  bi: BarChart3,
  chart: BarChart3,
  animation: Activity,
  "design-system": Blocks,
};

export function groupIcon(id: string): Component {
  return ICONS[id] ?? Boxes;
}

/** Two character monogram, e.g. "Vue.js" -> "Vu", "Next.js" -> "Ne". */
export function monogram(name: string): string {
  const cleaned = name.replace(/[^A-Za-z0-9]/g, "");
  if (!cleaned) return "??";
  if (cleaned.length === 1) return cleaned.toUpperCase();
  const first = cleaned.charAt(0);
  const second = cleaned.charAt(1);
  return `${first.toUpperCase()}${second.toLowerCase()}`;
}
