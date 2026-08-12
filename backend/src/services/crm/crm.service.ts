import { env, integrationAvailability } from "../../config/env.js";
import { MockCRMProvider } from "./mock-crm.provider.js";
import { TwentyCRMProvider } from "./twenty-crm.provider.js";
import type { CRMProvider } from "./types.js";

let provider: CRMProvider | null = null;

export function getCRMProvider(): CRMProvider {
  if (!provider) {
    provider = !env.mockMode && integrationAvailability.twentyCrm ? new TwentyCRMProvider() : new MockCRMProvider();
  }
  return provider;
}

export * from "./types.js";
