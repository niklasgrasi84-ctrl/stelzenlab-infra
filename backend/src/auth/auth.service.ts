import { env, integrationAvailability } from "../config/env.js";
import { logger } from "../logging/logger.js";
import { MockAuthProvider } from "./mock-auth.provider.js";
import { SupabaseAuthProvider } from "./supabase-auth.provider.js";
import type { AuthProvider } from "./provider.js";

let provider: AuthProvider | null = null;

export function getAuthProvider(): AuthProvider {
  if (!provider) {
    if (!env.mockMode && integrationAvailability.supabase) {
      provider = new SupabaseAuthProvider();
    } else {
      if (!env.mockMode) {
        logger.warn("MOCK_MODE is off but Supabase isn't configured — falling back to MockAuthProvider.");
      }
      provider = new MockAuthProvider();
    }
    logger.info({ provider: provider.key }, "auth provider selected");
  }
  return provider;
}

export * from "./provider.js";
