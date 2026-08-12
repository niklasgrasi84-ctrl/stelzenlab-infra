import "server-only";
import { hasInfrastructureApi } from "@/config/environment";
import { MockInfrastructureProvider } from "./mock-infrastructure.provider";
import { InfraApiProvider } from "./infra-api.provider";
import type { InfrastructureProvider } from "./types";

let provider: InfrastructureProvider | null = null;

export function getInfrastructureProvider(): InfrastructureProvider {
  if (!provider) {
    provider = hasInfrastructureApi ? new InfraApiProvider() : new MockInfrastructureProvider();
  }
  return provider;
}

export function getInfrastructureStatus() {
  return getInfrastructureProvider().getStatus();
}

export function isInfrastructureDemoMode() {
  return !hasInfrastructureApi;
}

export * from "./types";
