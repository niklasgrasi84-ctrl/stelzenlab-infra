import type { App } from "../../types/http.js";
import { env } from "../../config/env.js";

/**
 * Public, unauthenticated by design (section 45/46) — these exist for
 * load balancers, container orchestrators, and uptime monitoring, none
 * of which carry a session. Never return secrets, config values, or
 * anything beyond "is the process up and able to serve requests".
 */
export async function systemRoutes(app: App) {
  app.get("/health", async () => ({
    status: "ok",
    mode: env.mockMode ? "mock" : "live",
    timestamp: new Date().toISOString(),
  }));

  // Liveness: is the process running at all. Never fails once the server started.
  app.get("/liveness", async () => ({ status: "alive" }));

  // Readiness: is the process ready to serve traffic. Nothing here depends
  // on an external service being reachable — Mock Mode must stay "ready"
  // with zero configuration, by design.
  app.get("/readiness", async () => ({ status: "ready" }));
}
