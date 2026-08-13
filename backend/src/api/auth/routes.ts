import type { App } from "../../types/http.js";
import { getAuthProvider } from "../../auth/auth.service.js";
import { authenticate } from "../../middleware/authenticate.js";
import { authRateLimitConfig } from "../../security/rate-limit.js";
import { parse } from "../../validation/validate.js";
import { LoginSchema } from "../../validation/auth.schema.js";
import { recordAudit } from "../../services/audit/audit.service.js";
import { recordSecurityEvent } from "../../logging/security-logger.js";
import { AppError } from "../../types/errors.js";

export async function authRoutes(app: App) {
  app.post("/login", { config: authRateLimitConfig }, async (request, reply) => {
    const input = parse(LoginSchema, request.body);

    try {
      const { token, context } = await getAuthProvider().login(input.email, input.password);
      await recordAudit({
        organizationId: context.organization.id,
        userId: context.user.id,
        action: "LOGIN",
        resourceType: "session",
        resourceId: context.sessionId,
        success: true,
      });
      return reply.send({
        token,
        user: context.user,
        organization: context.organization,
        permissions: context.permissions,
      });
    } catch (err) {
      recordSecurityEvent("FAILED_LOGIN", { metadata: { email: input.email } });
      throw err;
    }
  });

  app.get("/session", { preHandler: authenticate }, async (request) => {
    const auth = request.auth;
    if (!auth) throw new AppError("UNAUTHORIZED", "Authentication required.");
    return { user: auth.user, organization: auth.organization, permissions: auth.permissions, mode: auth.mode };
  });

  app.post("/logout", { preHandler: authenticate }, async (request, reply) => {
    const auth = request.auth!;
    await recordAudit({
      organizationId: auth.organization.id,
      userId: auth.user.id,
      action: "LOGOUT",
      resourceType: "session",
      resourceId: auth.sessionId,
      success: true,
    });
    // Stateless JWT: nothing to revoke server-side in Mock Mode. Once
    // Supabase Auth is live, this should also call its sign-out endpoint.
    return reply.status(204).send();
  });
}
