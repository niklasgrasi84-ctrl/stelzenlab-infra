import type { LucideIcon } from "lucide-react";
import {
  Sparkles,
  Users,
  BrainCog,
  FolderKanban,
  Workflow,
  TrendingUp,
  Server,
  Settings,
  Home,
  MoreHorizontal,
} from "lucide-react";

export interface NavItem {
  key: string;
  label: string;
  href: string;
  icon: LucideIcon;
  description?: string;
}

/** Primary sections, shown in the desktop sidebar and mobile "More" drawer. */
export const primaryNav: NavItem[] = [
  { key: "home", label: "Home", href: "/", icon: Home, description: "Your command center" },
  { key: "hermes", label: "Hermes", href: "/hermes", icon: Sparkles, description: "AI company operator" },
  { key: "crm", label: "CRM", href: "/crm", icon: Users, description: "Leads & customers" },
  { key: "brain", label: "Company Brain", href: "/brain", icon: BrainCog, description: "Company knowledge" },
  { key: "projects", label: "Projects", href: "/projects", icon: FolderKanban, description: "Active initiatives" },
  { key: "automations", label: "Automations", href: "/automations", icon: Workflow, description: "Workflows & triggers" },
  { key: "business", label: "Business", href: "/business", icon: TrendingUp, description: "Company metrics" },
  { key: "infrastructure", label: "Infrastructure", href: "/infrastructure", icon: Server, description: "Servers & services" },
];

export const secondaryNav: NavItem[] = [
  { key: "settings", label: "Settings", href: "/settings", icon: Settings, description: "Integrations, team, security" },
];

/** Bottom tab bar on mobile — kept short; everything else lives behind "More". */
export const mobileTabs: NavItem[] = [
  primaryNav[0], // Home
  primaryNav[1], // Hermes
  primaryNav[2], // CRM
  primaryNav[3], // Brain
  { key: "more", label: "More", href: "/more", icon: MoreHorizontal, description: "All sections" },
];

export const allNav: NavItem[] = [...primaryNav, ...secondaryNav];
