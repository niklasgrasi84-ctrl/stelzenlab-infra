import type { Automation, IntegrationStatus } from "@/types";

export interface AutomationProvider {
  readonly key: string;
  getAutomations(): Promise<Automation[]>;
  triggerAutomation(id: string): Promise<void>;
  getStatus(): IntegrationStatus;
}
