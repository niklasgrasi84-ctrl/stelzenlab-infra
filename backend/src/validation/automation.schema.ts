import { z } from "zod";

/**
 * Explicit allowlist of triggerable workflows (section 23) — not an
 * arbitrary workflow ID. Extend this enum, and the matching entry in
 * services/automation/*, whenever a new automation is approved for
 * AI/API triggering.
 */
export const TriggerableWorkflow = z.enum([
  "WORKFLOW_LEAD_FOLLOWUP",
  "WORKFLOW_APPOINTMENT_CONFIRMATION",
  "WORKFLOW_CUSTOMER_ONBOARDING",
]);

export const TriggerAutomationSchema = z.object({
  workflow: TriggerableWorkflow,
  /** Required because triggering an automation is MEDIUM risk (section 59) — see tool-registry confirmation handling. */
  confirmed: z.boolean().optional().default(false),
  context: z.record(z.string(), z.unknown()).optional(),
});
export type TriggerAutomationInput = z.infer<typeof TriggerAutomationSchema>;
