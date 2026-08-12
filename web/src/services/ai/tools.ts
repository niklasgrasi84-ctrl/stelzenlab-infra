import "server-only";
import type { AIToolName } from "@/types";

/**
 * Future Hermes tool router. Hermes must never call CRM/Brain/Automation/
 * Infrastructure/Business services directly from a UI component — it
 * calls named tools here, which in turn call the same services.* used
 * everywhere else. None of these are wired to a real model yet (the
 * mock provider answers from canned text), but the shape is load-bearing:
 * when tool-calling is added to HermesProvider, each entry below becomes
 * a real handler with zero changes to CRM/Brain/Automation code.
 */
export const AI_TOOL_REGISTRY: Record<AIToolName, { description: string; implemented: boolean }> = {
  searchCRM: { description: "Search leads, customers and deals.", implemented: false },
  getCustomer: { description: "Look up a single customer by id.", implemented: false },
  createLead: { description: "Create a new CRM lead.", implemented: false },
  updateLead: { description: "Update an existing CRM lead.", implemented: false },
  searchCompanyBrain: { description: "Search company knowledge.", implemented: false },
  getDocument: { description: "Fetch a single Company Brain document.", implemented: false },
  getProject: { description: "Look up a project by id.", implemented: false },
  createTask: { description: "Create a task on a project.", implemented: false },
  getAutomationStatus: { description: "Check the status of an automation.", implemented: false },
  triggerAutomation: { description: "Trigger an n8n automation.", implemented: false },
  getInfrastructureStatus: { description: "Check server/service health.", implemented: false },
  getBusinessMetrics: { description: "Fetch current business KPIs.", implemented: false },
};
