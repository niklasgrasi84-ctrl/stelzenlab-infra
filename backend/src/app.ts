import Fastify from "fastify";
import sensible from "@fastify/sensible";
import { randomUUID } from "node:crypto";
import { logger } from "./logging/logger.js";
import { registerSecurityHeaders } from "./security/headers.js";
import { registerCors } from "./security/cors.js";
import { registerRateLimit } from "./security/rate-limit.js";
import { registerErrorHandler } from "./middleware/error-handler.js";
import { authRoutes } from "./api/auth/routes.js";
import { aiRoutes } from "./api/ai/routes.js";
import { crmRoutes } from "./api/crm/routes.js";
import { brainRoutes } from "./api/brain/routes.js";
import { projectsRoutes } from "./api/projects/routes.js";
import { automationsRoutes } from "./api/automations/routes.js";
import { businessRoutes } from "./api/business/routes.js";
import { infrastructureRoutes } from "./api/infrastructure/routes.js";
import { integrationsRoutes } from "./api/integrations/routes.js";
import { systemRoutes } from "./api/system/routes.js";
import { webhookRoutes } from "./api/integrations/webhooks.js";

export async function buildApp() {
  const app = Fastify({
    loggerInstance: logger,
    genReqId: () => randomUUID(),
    trustProxy: true,
    // Strip any property not declared in a route's JSON schema rather than
    // silently passing it through — reduces the input surface reaching services.
    ajv: { customOptions: { removeAdditional: "all", coerceTypes: true } },
  });

  await registerSecurityHeaders(app);
  await registerCors(app);
  await registerRateLimit(app);
  await app.register(sensible);

  registerErrorHandler(app);

  // /api/v1 — every domain lives behind API versioning (section 68) so a
  // future breaking change ships as /api/v2 without disrupting v1 clients.
  await app.register(systemRoutes, { prefix: "/api/v1/system" });
  await app.register(authRoutes, { prefix: "/api/v1/auth" });
  await app.register(aiRoutes, { prefix: "/api/v1/ai" });
  await app.register(crmRoutes, { prefix: "/api/v1/crm" });
  await app.register(brainRoutes, { prefix: "/api/v1/brain" });
  await app.register(projectsRoutes, { prefix: "/api/v1/projects" });
  await app.register(automationsRoutes, { prefix: "/api/v1/automations" });
  await app.register(businessRoutes, { prefix: "/api/v1/business" });
  await app.register(infrastructureRoutes, { prefix: "/api/v1/infrastructure" });
  await app.register(integrationsRoutes, { prefix: "/api/v1/integrations" });
  await app.register(webhookRoutes, { prefix: "/api/v1/webhooks" });

  return app;
}
