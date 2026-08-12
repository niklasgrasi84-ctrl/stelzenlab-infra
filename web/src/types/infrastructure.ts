import type { ID, ISODateString } from "./common";
import type { IntegrationStatus } from "./common";

export type ServiceHealth = "healthy" | "degraded" | "down" | "unknown";

export interface InfraService {
  id: ID;
  name: string;
  description?: string;
  health: ServiceHealth;
  status: IntegrationStatus;
  serverId: ID;
  lastCheckedAt?: ISODateString;
}

export interface InfraServer {
  id: ID;
  name: string;
  environment: "production" | "development" | "ai";
  status: IntegrationStatus;
  region?: string;
}
