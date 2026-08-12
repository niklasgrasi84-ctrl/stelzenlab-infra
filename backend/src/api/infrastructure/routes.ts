import type { App } from "../../types/http.js";
import { authenticate } from "../../middleware/authenticate.js";
import { requirePermission } from "../../security/authorize.js";
import { getInfrastructureProvider } from "../../services/infrastructure/infrastructure.service.js";

export async function infrastructureRoutes(app: App) {
  app.addHook("preHandler", authenticate);
  app.addHook("preHandler", requirePermission("infrastructure.read"));

  app.get("/servers", async () => getInfrastructureProvider().getServers());
  app.get("/services", async () => getInfrastructureProvider().getServices());

  // No POST/PATCH routes here on purpose — restart/deploy/exec operations
  // are not implemented anywhere in this backend (section 24/25).
}
