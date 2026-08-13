import type { InfraServer, InfraService } from "../../types/domain.js";
import type { InfrastructureProvider } from "./types.js";

const mockServers: InfraServer[] = [
  { id: "srv_production", name: "Production", environment: "production", status: "MOCK" },
  { id: "srv_ai", name: "AI Server", environment: "ai", status: "MOCK" },
];

const mockServices: InfraService[] = [
  { id: "svc_n8n", name: "n8n", serverId: "srv_production", health: "unknown", status: "MOCK" },
  { id: "svc_hermes", name: "Hermes", serverId: "srv_ai", health: "unknown", status: "MOCK" },
];

export class MockInfrastructureProvider implements InfrastructureProvider {
  readonly key = "mock" as const;

  getStatus() {
    return "MOCK" as const;
  }

  async getServers() {
    return mockServers;
  }

  async getServices() {
    return mockServices;
  }
}
