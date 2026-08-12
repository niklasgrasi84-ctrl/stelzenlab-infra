import "server-only";
import { MockBusinessProvider } from "./mock-business.provider";
import type { BusinessProvider } from "./types";

/**
 * No live business-metrics source is defined yet (it will likely be a
 * Supabase view over CRM + billing data). Until then this always
 * resolves to the mock provider — swap the ternary here, the same way
 * every other service does, once that source exists.
 */
let provider: BusinessProvider | null = null;

export function getBusinessProvider(): BusinessProvider {
  if (!provider) provider = new MockBusinessProvider();
  return provider;
}

export function getBusinessStatus() {
  return getBusinessProvider().getStatus();
}

export * from "./types";
