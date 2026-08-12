import { env, integrationAvailability } from "./env.js";
import type { IntegrationStatus, IntegrationStatusInfo } from "../types/integration.js";

function statusFor(available: boolean): IntegrationStatus {
  if (env.mockMode) return "MOCK";
  return available ? "CONNECTED" : "NOT_CONFIGURED";
}

/** Section 44 — the single source of truth for what Settings → Integrations (and GET /api/v1/integrations/status) shows. Never a fake "connected". */
export function getIntegrationsStatus(): IntegrationStatusInfo[] {
  return [
    { key: "hermes", name: "Hermes", status: statusFor(integrationAvailability.hermes), publicEndpoint: env.hermes.url },
    { key: "supabase", name: "Supabase", status: statusFor(integrationAvailability.supabase), publicEndpoint: env.supabase.url },
    { key: "twentyCrm", name: "Twenty CRM", status: statusFor(integrationAvailability.twentyCrm), publicEndpoint: env.twentyCrm.url },
    { key: "n8n", name: "n8n", status: statusFor(integrationAvailability.n8n), publicEndpoint: env.n8n.url },
    { key: "infrastructure", name: "Infrastructure API", status: statusFor(integrationAvailability.infrastructure) },
  ];
}
