import type { InfraServer, InfraService, IntegrationStatus } from "@/types";

export interface InfrastructureProvider {
  readonly key: string;
  getServers(): Promise<InfraServer[]>;
  getServices(): Promise<InfraService[]>;
  getStatus(): IntegrationStatus;
}
