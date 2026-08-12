import { env, integrationAvailability } from "../../config/env.js";
import { MockInfrastructureProvider } from "./mock-infrastructure.provider.js";
import { InfraApiProvider } from "./infra-api.provider.js";
import type { InfrastructureProvider } from "./types.js";

let provider: InfrastructureProvider | null = null;

export function getInfrastructureProvider(): InfrastructureProvider {
  if (!provider) {
    provider = !env.mockMode && integrationAvailability.infrastructure ? new InfraApiProvider() : new MockInfrastructureProvider();
  }
  return provider;
}

export * from "./types.js";
