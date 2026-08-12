import "server-only";
import type { IntegrationDefinition } from "@/types";
import {
  env,
  hasCompanyBrain,
  hasHermes,
  hasInfrastructureApi,
  hasN8n,
  hasSupabase,
  hasTwentyCrm,
} from "./environment";

/**
 * The full integration catalog for Stelzen Lab OS. This is the single
 * place that knows which providers exist, what they need to be
 * configured, and their current status. UI never talks to a provider
 * directly — it reads this list (via services in /services/*) and
 * renders one of: connected, disconnected, not_configured, error,
 * coming_soon.
 */
export function getIntegrations(): IntegrationDefinition[] {
  return [
    {
      key: "hermes",
      name: "Hermes",
      category: "ai",
      description: "Your AI company operator — chat, tool-calling, and orchestration.",
      status: hasHermes ? "connected" : "not_configured",
      requiredEnvVars: ["HERMES_URL", "HERMES_API_URL", "HERMES_API_KEY"],
      publicEndpoint: env.hermes.url,
      docsAnchor: "hermes",
    },
    {
      key: "supabase",
      name: "Supabase",
      category: "database",
      description: "Database, auth, storage, and the Company Brain vector store.",
      status: hasSupabase ? "connected" : "not_configured",
      requiredEnvVars: [
        "NEXT_PUBLIC_SUPABASE_URL",
        "NEXT_PUBLIC_SUPABASE_ANON_KEY",
        "SUPABASE_SERVICE_ROLE_KEY",
      ],
      publicEndpoint: env.supabase.url,
      docsAnchor: "supabase",
    },
    {
      key: "twentyCrm",
      name: "Twenty CRM",
      category: "crm",
      description: "Leads, customers, and deal pipeline.",
      status: hasTwentyCrm ? "connected" : "not_configured",
      requiredEnvVars: ["TWENTY_CRM_URL", "TWENTY_CRM_API_URL", "TWENTY_CRM_API_KEY"],
      publicEndpoint: env.twentyCrm.url,
      docsAnchor: "twenty-crm",
    },
    {
      key: "n8n",
      name: "n8n",
      category: "automation",
      description: "Workflow automations across the company.",
      status: hasN8n ? "connected" : "not_configured",
      requiredEnvVars: ["N8N_URL", "N8N_API_URL", "N8N_API_KEY"],
      publicEndpoint: env.n8n.url,
      docsAnchor: "n8n",
    },
    {
      key: "companyBrain",
      name: "Company Brain",
      category: "productivity",
      description: "Company knowledge, SOPs, and documentation search.",
      status: hasCompanyBrain ? "connected" : "not_configured",
      requiredEnvVars: ["COMPANY_BRAIN_URL", "COMPANY_BRAIN_API_KEY"],
      publicEndpoint: env.companyBrain.url,
      docsAnchor: "company-brain",
    },
    {
      key: "infrastructure",
      name: "Infrastructure API",
      category: "infrastructure",
      description: "Server and service status monitoring.",
      status: hasInfrastructureApi ? "connected" : "not_configured",
      requiredEnvVars: ["INFRASTRUCTURE_API_URL", "INFRASTRUCTURE_API_KEY"],
      publicEndpoint: env.infrastructure.apiUrl,
      docsAnchor: "infrastructure",
    },
    {
      key: "googleCalendar",
      name: "Google Calendar",
      category: "productivity",
      description: "Company calendar and scheduling.",
      status: "coming_soon",
      requiredEnvVars: ["GOOGLE_CALENDAR_URL"],
      docsAnchor: "future-integrations",
    },
    {
      key: "googleDrive",
      name: "Google Drive",
      category: "productivity",
      description: "Shared company files and folders.",
      status: "coming_soon",
      requiredEnvVars: ["GOOGLE_DRIVE_URL"],
      docsAnchor: "future-integrations",
    },
    {
      key: "notion",
      name: "Notion",
      category: "productivity",
      description: "Docs and wiki sync into Company Brain.",
      status: "coming_soon",
      requiredEnvVars: ["NOTION_URL", "NOTION_API_KEY"],
      docsAnchor: "future-integrations",
    },
    {
      key: "github",
      name: "GitHub",
      category: "infrastructure",
      description: "Repositories, deployments, and issue tracking.",
      status: "coming_soon",
      requiredEnvVars: ["GITHUB_URL", "GITHUB_TOKEN"],
      docsAnchor: "future-integrations",
    },
  ];
}

export function getIntegration(key: string): IntegrationDefinition | undefined {
  return getIntegrations().find((i) => i.key === key);
}
