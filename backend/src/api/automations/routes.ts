import type { App } from "../../types/http.js";
import { authenticate } from "../../middleware/authenticate.js";
import { requirePermission } from "../../security/authorize.js";
import { aiRateLimitConfig } from "../../security/rate-limit.js";
import { parse } from "../../validation/validate.js";
import { TriggerAutomationSchema } from "../../validation/automation.schema.js";
import { getAutomationProvider } from "../../services/automation/automation.service.js";
import { recordAudit } from "../../services/audit/audit.service.js";
import { AppError } from "../../types/errors.js";

export async function automationsRoutes(app: App) {
  app.addHook("preHandler", authenticate);

  app.get("/", { preHandler: requirePermission("automation.read") }, async () => {
    return getAutomationProvider().getAutomations();
  });

  // Triggering a workflow is a MEDIUM-risk, state-changing action (section 59)
  // — same rate-limit tier as AI endpoints, and requires explicit confirmation.
  app.post("/trigger", { preHandler: requirePermission("automation.trigger"), config: aiRateLimitConfig }, async (request) => {
    const input = parse(TriggerAutomationSchema, request.body);
    const auth = request.auth!;

    if (!input.confirmed) {
      throw new AppError("CONFIRMATION_REQUIRED", `Triggering "${input.workflow}" requires explicit confirmation (confirmed: true).`);
    }

    let success = true;
    try {
      await getAutomationProvider().triggerAutomation(input.workflow);
    } catch (err) {
      success = false;
      throw err;
    } finally {
      await recordAudit({
        organizationId: auth.organization.id,
        userId: auth.user.id,
        action: "AUTOMATION_TRIGGER",
        resourceType: "automation",
        resourceId: input.workflow,
        success,
      });
    }

    return { triggered: input.workflow };
  });
}
