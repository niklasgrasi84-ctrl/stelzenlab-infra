import "server-only";
import { hasTwentyCrm } from "@/config/environment";
import { MockCRMProvider } from "./mock-crm.provider";
import { TwentyCRMProvider } from "./twenty.provider";
import type { CRMProvider } from "./types";

let provider: CRMProvider | null = null;

export function getCRMProvider(): CRMProvider {
  if (!provider) {
    provider = hasTwentyCrm ? new TwentyCRMProvider() : new MockCRMProvider();
  }
  return provider;
}

export function getCRMStatus() {
  return getCRMProvider().getStatus();
}

export function isCRMDemoMode() {
  return !hasTwentyCrm;
}

export * from "./types";
