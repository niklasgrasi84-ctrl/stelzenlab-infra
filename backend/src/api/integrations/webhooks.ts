import type { App } from "../../types/http.js";
import { env, isPlaceholder } from "../../config/env.js";
import { verifyWebhookSignature } from "../../security/webhook.js";
import { recordSecurityEvent } from "../../logging/security-logger.js";
import { recordAudit } from "../../services/audit/audit.service.js";
import { AppError } from "../../types/errors.js";
import { aiRateLimitConfig } from "../../security/rate-limit.js";

/**
 * Inbound webhooks (e.g. n8n workflow callbacks). Not user sessions —
 * authenticated by HMAC signature instead of a bearer token (section
 * 36). Scoped to this plugin only: the raw-body content-type parser
 * below doesn't affect any other route in the app.
 */
export async function webhookRoutes(app: App) {
  app.addContentTypeParser("application/json", { parseAs: "buffer" }, (request, body, done) => {
    const raw = body.toString("utf8");
    request.rawBody = raw;
    try {
      done(null, raw.length > 0 ? JSON.parse(raw) : {});
    } catch (err) {
      done(err as Error, undefined);
    }
  });

  app.post("/n8n", { config: aiRateLimitConfig }, async (request, reply) => {
    if (!env.webhookSecret || isPlaceholder(env.webhookSecret)) {
      throw new AppError("INTEGRATION_NOT_CONFIGURED", "Webhook receiving is not configured.");
    }

    const signature = request.headers["x-webhook-signature"];
    const timestamp = request.headers["x-webhook-timestamp"];

    const valid =
      typeof signature === "string" &&
      typeof timestamp === "string" &&
      verifyWebhookSignature(request.rawBody ?? "", signature, timestamp, env.webhookSecret);

    if (!valid) {
      recordSecurityEvent("SUSPICIOUS_REQUEST", { route: "/api/v1/webhooks/n8n", metadata: { reason: "invalid_webhook_signature" } });
      throw new AppError("WEBHOOK_INVALID_SIGNATURE", "Invalid webhook signature.");
    }

    // Anonymous/system-level audit entry — no end-user session to attribute this to.
    await recordAudit({
      organizationId: "system",
      userId: "system:n8n-webhook",
      action: "INTEGRATION_ACCESS",
      resourceType: "webhook",
      resourceId: "n8n",
      success: true,
    });

    return reply.status(202).send({ received: true });
  });
}
