import { env, integrationAvailability } from "../../config/env.js";
import { MockBrainProvider } from "./mock-brain.provider.js";
import { SupabaseBrainProvider } from "./supabase-brain.provider.js";
import type { BrainProvider } from "./types.js";

let provider: BrainProvider | null = null;

export function getBrainProvider(): BrainProvider {
  if (!provider) {
    provider = !env.mockMode && integrationAvailability.supabase ? new SupabaseBrainProvider() : new MockBrainProvider();
  }
  return provider;
}

export * from "./types.js";
