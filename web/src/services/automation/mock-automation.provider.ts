import { mockAutomations } from "@/mock/automations";
import type { AutomationProvider } from "./types";

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class MockAutomationProvider implements AutomationProvider {
  readonly key = "mock";

  getStatus() {
    return "coming_soon" as const;
  }

  async getAutomations() {
    await wait(150);
    return mockAutomations;
  }

  async triggerAutomation(): Promise<void> {
    await wait(150);
    throw new Error("Triggering automations requires a connected n8n instance.");
  }
}
