import "server-only";
import { hasHermes } from "@/config/environment";
import { MockAIProvider } from "./mock-provider";
import { HermesProvider } from "./hermes-provider";
import type { AIProvider } from "./types";

let provider: AIProvider | null = null;

/** Resolves the active AI provider based on current configuration. */
export function getAIProvider(): AIProvider {
  if (!provider) {
    provider = hasHermes ? new HermesProvider() : new MockAIProvider();
  }
  return provider;
}

export function getAIStatus() {
  return getAIProvider().getStatus();
}

export function isAIDemoMode() {
  return !hasHermes;
}

export * from "./types";
