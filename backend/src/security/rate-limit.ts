import rateLimit from "@fastify/rate-limit";
import type { App } from "../types/http.js";
import { env } from "../config/env.js";

/**
 * Global default: applied to every route unless overridden per-route
 * (see stricter configs below for /auth and /ai). Keyed by IP — once
 * real auth is wired end-to-end, this can additionally key by user id
 * for authenticated routes; IP-based is the safe, dependency-free
 * default for a service that must also protect its own login endpoint
 * before any session exists.
 */
export async function registerRateLimit(app: App) {
  await app.register(rateLimit, {
    global: env.rateLimit.enabled,
    max: env.rateLimit.max,
    timeWindow: env.rateLimit.windowMs,
    // No `ban` option set — its default (-1) means "always respond 429 on
    // exceeding". Passing 0 here means the opposite of what it looks like:
    // an immediate 403 ban on the first excess, which is not what we want.
    addHeadersOnExceeding: { "x-ratelimit-limit": true, "x-ratelimit-remaining": true, "x-ratelimit-reset": true },
    addHeaders: { "x-ratelimit-limit": true, "x-ratelimit-remaining": true, "x-ratelimit-reset": true },
  });
}

/** Stricter limit for /api/v1/auth/* — brute-force protection (section 29). */
export const authRateLimitConfig = {
  rateLimit: { max: env.rateLimit.authMax, timeWindow: env.rateLimit.windowMs },
};

/** Stricter limit for AI endpoints — most expensive/abusable surface (section 28). */
export const aiRateLimitConfig = {
  rateLimit: { max: env.rateLimit.aiMax, timeWindow: env.rateLimit.windowMs },
};
