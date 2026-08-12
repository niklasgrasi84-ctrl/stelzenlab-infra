import { env, integrationAvailability } from "../../config/env.js";
import { MockAIProvider } from "./mock-ai.provider.js";
import { HermesProvider } from "./hermes.provider.js";
import type { AIProvider } from "./types.js";

let provider: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (!provider) {
    provider = !env.mockMode && integrationAvailability.hermes ? new HermesProvider() : new MockAIProvider();
  }
  return provider;
}

export * from "./types.js";
