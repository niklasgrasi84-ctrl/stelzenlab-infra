import type { AuthContext } from "./auth.js";

declare module "fastify" {
  interface FastifyRequest {
    /** Set by middleware/authenticate.ts. Absent on public routes. */
    auth?: AuthContext;
    /** Set only within api/integrations/webhooks.ts's scoped content-type parser — needed for HMAC verification. */
    rawBody?: string;
  }
}
