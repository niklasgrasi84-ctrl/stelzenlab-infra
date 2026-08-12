import type { FastifyInstance } from "fastify";

/**
 * Loosely-typed alias for the app instance, used by plugin-registration
 * helpers (security/*, middleware/*). Needed because `buildApp()` uses
 * `loggerInstance` (a concrete Pino type) rather than `logger` (a config
 * object) — that makes the real FastifyInstance type param-specific in
 * a way plugin helpers don't need to care about.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- intentionally loose; see comment above
export type App = FastifyInstance<any, any, any, any, any>;
