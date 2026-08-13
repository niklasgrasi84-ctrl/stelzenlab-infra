import { env } from "../../config/env.js";
import { safeFetch } from "../../security/ssrf-guard.js";
import { AppError } from "../../types/errors.js";

/**
 * n8n only ever triggers workflows by *webhook path*, resolved from the
 * TriggerableWorkflow allowlist (validation/automation.schema.ts) — this
 * client has no method that accepts an arbitrary workflow ID.
 */
const WORKFLOW_WEBHOOK_PATHS: Record<string, string> = {
  WORKFLOW_LEAD_FOLLOWUP: "/webhook/lead-followup",
  WORKFLOW_APPOINTMENT_CONFIRMATION: "/webhook/appointment-confirmation",
  WORKFLOW_CUSTOMER_ONBOARDING: "/webhook/customer-onboarding",
};

export async function triggerN8nWorkflow(workflow: string, context?: Record<string, unknown>): Promise<void> {
  if (!env.n8n.apiUrl || !env.n8n.apiKey) {
    throw new AppError("INTEGRATION_NOT_CONFIGURED", "n8n is not configured.");
  }
  const path = WORKFLOW_WEBHOOK_PATHS[workflow];
  if (!path) {
    throw new AppError("VALIDATION_ERROR", `Unknown workflow: ${workflow}`);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await safeFetch(`${env.n8n.apiUrl}${path}`, {
      method: "POST",
      headers: { "X-N8N-API-KEY": env.n8n.apiKey, "Content-Type": "application/json" },
      body: JSON.stringify(context ?? {}),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new AppError("AUTOMATION_ERROR", `n8n responded with status ${res.status}.`);
    }
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError("INTEGRATION_UNAVAILABLE", "n8n request failed.", err);
  } finally {
    clearTimeout(timeout);
  }
}
