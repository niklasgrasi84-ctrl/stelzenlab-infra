import { mockServers, mockServices } from "@/mock/infrastructure";
import type { InfrastructureProvider } from "./types";

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class MockInfrastructureProvider implements InfrastructureProvider {
  readonly key = "mock";

  getStatus() {
    return "coming_soon" as const;
  }

  async getServers() {
    await wait(150);
    return mockServers;
  }

  async getServices() {
    await wait(150);
    return mockServices;
  }
}
