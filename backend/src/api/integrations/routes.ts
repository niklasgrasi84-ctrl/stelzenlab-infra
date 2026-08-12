import type { App } from "../../types/http.js";
import { authenticate } from "../../middleware/authenticate.js";
import { requirePermission } from "../../security/authorize.js";
import { getIntegrationsStatus } from "../../config/integrations.js";

export async function integrationsRoutes(app: App) {
  app.addHook("preHandler", authenticate);
  app.addHook("preHandler", requirePermission("integrations.read"));

  // Status only — name, key, CONNECTED/NOT_CONFIGURED/etc, and a
  // non-secret public endpoint. Never an API key or token (section 45).
  app.get("/status", async () => ({ integrations: getIntegrationsStatus() }));
}
