import cors from "@fastify/cors";
import type { App } from "../types/http.js";
import { env } from "../config/env.js";
import { logger } from "../logging/logger.js";

/**
 * Never "*". Origins come from ALLOWED_ORIGINS (config/env.ts) — a
 * closed allowlist, checked per-request. Requests with no Origin header
 * (server-to-server, curl, mobile) are allowed through since CORS is a
 * browser-enforced concept; they still go through auth/authz normally.
 */
export async function registerCors(app: App) {
  if (env.allowedOrigins.length === 0) {
    logger.warn("ALLOWED_ORIGINS is empty — no browser-based frontend will be able to call this API.");
  }

  await app.register(cors, {
    origin: (origin, callback) => {
      if (!origin || env.allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Origin not allowed"), false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  });
}
