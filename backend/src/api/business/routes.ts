import type { App } from "../../types/http.js";
import { authenticate } from "../../middleware/authenticate.js";
import { requirePermission } from "../../security/authorize.js";
import { getBusinessMetrics } from "../../services/business/business.service.js";

export async function businessRoutes(app: App) {
  app.addHook("preHandler", authenticate);
  app.addHook("preHandler", requirePermission("business.read"));

  app.get("/", async () => getBusinessMetrics());
}
