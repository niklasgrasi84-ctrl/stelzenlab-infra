/**
 * MOCK DATA — demo infrastructure snapshot. Replace via
 * services/infrastructure once INFRASTRUCTURE_API_URL is connected.
 */
import type { InfraServer, InfraService } from "@/types";
import { minutesAgo } from "./utils";

export const mockServers: InfraServer[] = [
  { id: "srv_production", name: "Production", environment: "production", status: "coming_soon", region: "eu-central" },
  { id: "srv_development", name: "Development", environment: "development", status: "coming_soon", region: "eu-central" },
  { id: "srv_ai", name: "AI Server", environment: "ai", status: "coming_soon", region: "eu-central" },
];

export const mockServices: InfraService[] = [
  { id: "svc_n8n", name: "n8n", description: "Automation engine", health: "unknown", status: "not_configured", serverId: "srv_production", lastCheckedAt: minutesAgo(5) },
  { id: "svc_hermes", name: "Hermes", description: "AI operating layer", health: "unknown", status: "not_configured", serverId: "srv_ai", lastCheckedAt: minutesAgo(5) },
  { id: "svc_openhands", name: "OpenHands", description: "Autonomous dev agent", health: "unknown", status: "coming_soon", serverId: "srv_ai" },
  { id: "svc_twenty", name: "Twenty CRM", description: "CRM backend", health: "unknown", status: "not_configured", serverId: "srv_production" },
  { id: "svc_supabase", name: "Supabase", description: "Database, auth & storage", health: "unknown", status: "not_configured", serverId: "srv_production" },
  { id: "svc_livekit", name: "LiveKit", description: "Realtime voice infrastructure", health: "unknown", status: "coming_soon", serverId: "srv_ai" },
];
