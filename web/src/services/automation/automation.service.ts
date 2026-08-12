import "server-only";
import { hasN8n } from "@/config/environment";
import { MockAutomationProvider } from "./mock-automation.provider";
import { N8nAutomationProvider } from "./n8n.provider";
import type { AutomationProvider } from "./types";

let provider: AutomationProvider | null = null;

export function getAutomationProvider(): AutomationProvider {
  if (!provider) {
    provider = hasN8n ? new N8nAutomationProvider() : new MockAutomationProvider();
  }
  return provider;
}

export function getAutomationStatus() {
  return getAutomationProvider().getStatus();
}

export function isAutomationDemoMode() {
  return !hasN8n;
}

export * from "./types";
