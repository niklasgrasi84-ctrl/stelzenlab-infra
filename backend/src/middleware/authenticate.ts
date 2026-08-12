import type { FastifyReply, FastifyRequest } from "fastify";
import { getAuthProvider } from "../auth/auth.service.js";
import { AppError } from "../types/errors.js";
import { recordSecurityEvent } from "../logging/security-logger.js";

function extractBearerToken(request: FastifyRequest): string | null {
  const header = request.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  const token = header.slice("Bearer ".length).trim();
  return token.length > 0 ? token : null;
}

/**
 * Zero Trust: every protected route runs this first, regardless of
 * where the request claims to originate (frontend, Hermes, n8n,
 * another internal service). No token, no request.auth, no access.
 */
export async function authenticate(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  const token = extractBearerToken(request);
  if (!token) {
    recordSecurityEvent("UNAUTHORIZED_ACCESS", { route: request.routeOptions?.url ?? request.url, metadata: { reason: "missing_token" } });
    throw new AppError("UNAUTHORIZED", "Authentication required.");
  }

  const context = await getAuthProvider().verifyToken(token);
  if (!context) {
    recordSecurityEvent("INVALID_TOKEN", { route: request.routeOptions?.url ?? request.url });
    throw new AppError("UNAUTHORIZED", "Invalid or expired session.");
  }

  request.auth = context;
}
