import type { Automation } from "../../types/domain.js";
import type { IntegrationStatus } from "../../types/integration.js";

export interface AutomationProvider {
  readonly key: "mock" | "n8n";
  getAutomations(): Promise<Automation[]>;
  /** `workflow` must be one of validation/automation.schema.ts's TriggerableWorkflow — never an arbitrary ID. */
  triggerAutomation(workflow: string): Promise<void>;
  getStatus(): IntegrationStatus;
}
