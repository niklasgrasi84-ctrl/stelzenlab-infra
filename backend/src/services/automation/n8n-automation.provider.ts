import { integrationAvailability } from "../../config/env.js";
import type { Automation } from "../../types/domain.js";
import { triggerN8nWorkflow } from "../../integrations/n8n/n8n.client.js";
import { AppError } from "../../types/errors.js";
import type { AutomationProvider } from "./types.js";

export class N8nAutomationProvider implements AutomationProvider {
  readonly key = "n8n" as const;

  getStatus() {
    return integrationAvailability.n8n ? ("CONNECTED" as const) : ("NOT_CONFIGURED" as const);
  }

  async getAutomations(): Promise<Automation[]> {
    // TODO: map n8n's /workflows response onto Automation[] once connected.
    throw new AppError("AUTOMATION_ERROR", "Listing live n8n workflows is not implemented yet.");
  }

  async triggerAutomation(workflow: string): Promise<void> {
    await triggerN8nWorkflow(workflow);
  }
}
