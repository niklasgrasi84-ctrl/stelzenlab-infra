import { allNav } from "@/config/navigation";
import { mockCustomers, mockLeads } from "@/mock/leads";
import { mockKnowledgeItems } from "@/mock/knowledge";
import { mockProjects } from "@/mock/projects";
import { mockAutomations } from "@/mock/automations";
import type { SearchResultItem } from "./types";

/**
 * Global search across mock data — client-safe (no secrets involved),
 * used by the Cmd+K command palette. Once real providers are connected,
 * this becomes a server action that fans out to crm.service /
 * brain.service / automation.service instead of reading mock arrays
 * directly; the SearchResultItem shape stays the same, so the palette
 * UI doesn't change.
 */
export function searchEverything(query: string): SearchResultItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const results: SearchResultItem[] = [];

  for (const item of allNav) {
    if (item.label.toLowerCase().includes(q)) {
      results.push({ id: `nav_${item.key}`, title: item.label, subtitle: item.description, category: "navigation", href: item.href });
    }
  }

  for (const lead of mockLeads) {
    if (lead.company.toLowerCase().includes(q) || lead.name.toLowerCase().includes(q)) {
      results.push({ id: lead.id, title: lead.company, subtitle: `Lead — ${lead.name}`, category: "crm", href: "/crm" });
    }
  }
  for (const customer of mockCustomers) {
    if (customer.company.toLowerCase().includes(q) || customer.name.toLowerCase().includes(q)) {
      results.push({ id: customer.id, title: customer.company, subtitle: `Customer — ${customer.name}`, category: "crm", href: "/crm" });
    }
  }

  for (const item of mockKnowledgeItems) {
    if (item.title.toLowerCase().includes(q) || item.summary?.toLowerCase().includes(q)) {
      results.push({ id: item.id, title: item.title, subtitle: "Company Brain", category: "brain", href: "/brain" });
    }
  }

  for (const project of mockProjects) {
    if (project.name.toLowerCase().includes(q)) {
      results.push({ id: project.id, title: project.name, subtitle: "Project", category: "projects", href: `/projects/${project.id}` });
    }
  }

  for (const automation of mockAutomations) {
    if (automation.name.toLowerCase().includes(q)) {
      results.push({ id: automation.id, title: automation.name, subtitle: "Automation", category: "automations", href: "/automations" });
    }
  }

  return results.slice(0, 20);
}
