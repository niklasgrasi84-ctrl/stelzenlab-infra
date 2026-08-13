import { env, integrationAvailability } from "../../config/env.js";
import { MockAutomationProvider } from "./mock-automation.provider.js";
import { N8nAutomationProvider } from "./n8n-automation.provider.js";
import type { AutomationProvider } from "./types.js";

let provider: AutomationProvider | null = null;

export function getAutomationProvider(): AutomationProvider {
  if (!provider) {
    provider = !env.mockMode && integrationAvailability.n8n ? new N8nAutomationProvider() : new MockAutomationProvider();
  }
  return provider;
}

export * from "./types.js";
