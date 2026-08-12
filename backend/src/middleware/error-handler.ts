import type { FastifyReply, FastifyRequest } from "fastify";
import type { App } from "../types/http.js";
import { AppError } from "../types/errors.js";
import { recordSecurityEvent } from "../logging/security-logger.js";

/**
 * The ONE place that decides what an error looks like to a client.
 * Every route relies on this instead of hand-rolling error responses —
 * that's what keeps section 40 (no stack traces / connection strings /
 * credentials / internal paths to the client) true everywhere, not just
 * in the routes someone remembered to be careful in.
 */
export function registerErrorHandler(app: App) {
  app.setErrorHandler((error, request: FastifyRequest, reply: FastifyReply) => {
    if (error instanceof AppError) {
      request.log.warn({ err: error, code: error.code, detail: error.internalDetail }, "handled_error");

      if (error.code === "FORBIDDEN") {
        recordSecurityEvent("PERMISSION_DENIED", { route: request.routeOptions?.url ?? request.url });
      } else if (error.code === "UNAUTHORIZED") {
        recordSecurityEvent("UNAUTHORIZED_ACCESS", { route: request.routeOptions?.url ?? request.url });
      }

      return reply.status(error.statusCode).send(error.toClientBody());
    }

    // Fastify's own validation errors carry a `validation` array and statusCode 400.
    const maybeFastifyValidation = error as { validation?: unknown; statusCode?: number };
    if (maybeFastifyValidation.validation) {
      request.log.warn({ err: error }, "fastify_validation_error");
      return reply.status(400).send({ error: { code: "VALIDATION_ERROR", message: "Invalid request." } });
    }

    // @fastify/rate-limit throws a plain error with statusCode 429.
    if (maybeFastifyValidation.statusCode === 429) {
      recordSecurityEvent("RATE_LIMIT_TRIGGERED", { route: request.routeOptions?.url ?? request.url });
      return reply.status(429).send({ error: { code: "RATE_LIMITED", message: "Too many requests." } });
    }

    // Unexpected error: full detail server-side only.
    request.log.error({ err: error }, "unhandled_error");
    return reply.status(500).send({ error: { code: "INTERNAL_ERROR", message: "Something went wrong." } });
  });

  app.setNotFoundHandler((request, reply) => {
    reply.status(404).send({ error: { code: "NOT_FOUND", message: "Resource not found." } });
  });
}
