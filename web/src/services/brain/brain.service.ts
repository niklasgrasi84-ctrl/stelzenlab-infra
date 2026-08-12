import "server-only";
import { hasSupabase } from "@/config/environment";
import { MockBrainProvider } from "./mock-brain.provider";
import { SupabaseBrainProvider } from "./supabase-brain.provider";
import type { BrainProvider } from "./types";

let provider: BrainProvider | null = null;

export function getBrainProvider(): BrainProvider {
  if (!provider) {
    provider = hasSupabase ? new SupabaseBrainProvider() : new MockBrainProvider();
  }
  return provider;
}

export function getBrainStatus() {
  return getBrainProvider().getStatus();
}

export function isBrainDemoMode() {
  return !hasSupabase;
}

export * from "./types";
