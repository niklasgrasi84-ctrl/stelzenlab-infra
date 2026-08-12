import pino from "pino";
import { env } from "../config/env.js";

/**
 * Paths Pino redacts automatically wherever they appear in a logged
 * object (request/response serializers, and anything passed to
 * `logger.info(obj, msg)`). This is the primary defense for section 39
 * (log redaction) — never remove a path without a very good reason.
 */
export const REDACT_PATHS = [
  "req.headers.authorization",
  "req.headers.cookie",
  "req.headers['x-api-key']",
  "*.password",
  "*.apiKey",
  "*.api_key",
  "*.token",
  "*.accessToken",
  "*.refreshToken",
  "*.secret",
  "*.serviceRoleKey",
  "*.service_role_key",
  "*.authorization",
  "*.Authorization",
];

export const logger = pino({
  level: env.logLevel,
  redact: { paths: REDACT_PATHS, censor: "[REDACTED]" },
  transport:
    env.nodeEnv === "development"
      ? { target: "pino-pretty", options: { colorize: true, translateTime: "HH:MM:ss", ignore: "pid,hostname" } }
      : undefined,
  base: { service: "stelzenlab-os-backend" },
});

export type Logger = typeof logger;
