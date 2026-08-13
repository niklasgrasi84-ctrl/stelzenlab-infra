import { randomUUID } from "node:crypto";
import type { App } from "../../types/http.js";
import { authenticate } from "../../middleware/authenticate.js";
import { requirePermission } from "../../security/authorize.js";
import { aiRateLimitConfig } from "../../security/rate-limit.js";
import { parse } from "../../validation/validate.js";
import { ChatMessageSchema, ToolCallSchema } from "../../validation/ai.schema.js";
import { getAIProvider } from "../../services/ai/ai.service.js";
import { invokeTool, listAvailableTools } from "../../services/ai/tool-router.js";
import { recordAudit } from "../../services/audit/audit.service.js";

export async function aiRoutes(app: App) {
  app.addHook("preHandler", authenticate);
  app.addHook("preHandler", requirePermission("ai.use"));

  app.post("/chat", { config: aiRateLimitConfig }, async (request) => {
    const input = parse(ChatMessageSchema, request.body);
    const auth = request.auth!;

    const messages = input.messages.map((m) => ({ id: randomUUID(), createdAt: new Date().toISOString(), ...m }));

    let success = true;
    let reply;
    try {
      reply = await getAIProvider().chat(messages);
    } catch (err) {
      success = false;
      throw err;
    } finally {
      await recordAudit({
        organizationId: auth.organization.id,
        userId: auth.user.id,
        action: "AI_REQUEST",
        resourceType: "ai_chat",
        success,
        metadata: { messageCount: messages.length },
      });
    }

    return { message: reply };
  });

  app.get("/tools", async (request) => {
    return { tools: listAvailableTools(request.auth!) };
  });

  // The only way any tool ever runs — see services/ai/tool-router.ts for
  // the full permission/validation/confirmation/audit chain. This route
  // itself adds nothing beyond auth + the ai.use gate; invokeTool() does
  // the real enforcement, per-tool.
  app.post("/tools/invoke", { preHandler: requirePermission("ai.execute"), config: aiRateLimitConfig }, async (request) => {
    const input = parse(ToolCallSchema, request.body);
    return invokeTool({ tool: input.tool, args: input.args, confirmed: input.confirmed }, request.auth!);
  });
}
