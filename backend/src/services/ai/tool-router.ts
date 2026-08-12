import type { AuthContext } from "../../types/auth.js";
import { AppError } from "../../types/errors.js";
import { hasPermission } from "../../security/rbac.js";
import { recordSecurityEvent } from "../../logging/security-logger.js";
import { recordAudit } from "../audit/audit.service.js";
import { parse } from "../../validation/validate.js";
import { TOOL_REGISTRY } from "./tool-registry.js";

export interface ToolInvocation {
  tool: string;
  args: unknown;
  confirmed: boolean;
}

/**
 * The ONLY path from "Hermes wants to do something" to "something
 * actually happens" (section 19: User → Hermes → Tool Router →
 * Permission Check → Tool → Service → External System). Every check
 * below runs unconditionally, in this order, for every single tool
 * call — there is no bypass and no direct route from Hermes to a
 * service.
 */
export async function invokeTool(invocation: ToolInvocation, auth: AuthContext): Promise<unknown> {
  const tool = TOOL_REGISTRY[invocation.tool];

  if (!tool) {
    throw new AppError("VALIDATION_ERROR", `Unknown tool: ${invocation.tool}`);
  }

  if (!hasPermission(auth.permissions, tool.requiredPermission)) {
    recordSecurityEvent("PERMISSION_DENIED", {
      organizationId: auth.organization.id,
      userId: auth.user.id,
      metadata: { tool: tool.name, requiredPermission: tool.requiredPermission },
    });
    throw new AppError("FORBIDDEN", `Missing required permission: ${tool.requiredPermission}`);
  }

  if (tool.requiresConfirmation && !invocation.confirmed) {
    throw new AppError(
      "CONFIRMATION_REQUIRED",
      `"${tool.name}" is a ${tool.riskLevel}-risk action and requires explicit confirmation (confirmed: true).`
    );
  }

  const args = parse(tool.inputSchema, invocation.args);

  let result: unknown;
  let success = true;
  try {
    result = await tool.handler(args, { auth });
  } catch (err) {
    success = false;
    throw err;
  } finally {
    await recordAudit({
      organizationId: auth.organization.id,
      userId: auth.user.id,
      action: "AI_TOOL_EXECUTION",
      resourceType: "ai_tool",
      resourceId: tool.name,
      metadata: { riskLevel: tool.riskLevel, args },
      success,
    });
  }

  return result;
}

export function listAvailableTools(auth: AuthContext) {
  return Object.values(TOOL_REGISTRY)
    .filter((t) => hasPermission(auth.permissions, t.requiredPermission))
    .map((t) => ({
      name: t.name,
      description: t.description,
      riskLevel: t.riskLevel,
      requiresConfirmation: t.requiresConfirmation,
    }));
}
