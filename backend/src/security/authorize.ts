import type { FastifyReply, FastifyRequest } from "fastify";
import type { Permission } from "../types/auth.js";
import { AppError } from "../types/errors.js";
import { hasPermission } from "./rbac.js";
import { recordSecurityEvent } from "../logging/security-logger.js";

/**
 * Route-level authorization: `authorize(request, "crm.read")` (or as a
 * preHandler factory — see `requirePermission` below). Default deny:
 * anything not explicitly granted by the role's permission list in
 * rbac.ts is refused, full stop.
 */
export function authorize(request: FastifyRequest, permission: Permission): void {
  if (!request.auth) {
    throw new AppError("UNAUTHORIZED", "Authentication required.");
  }
  if (!hasPermission(request.auth.permissions, permission)) {
    recordSecurityEvent("PERMISSION_DENIED", {
      organizationId: request.auth.organization.id,
      userId: request.auth.user.id,
      route: request.routeOptions?.url ?? request.url,
      metadata: { requiredPermission: permission },
    });
    throw new AppError("FORBIDDEN", `Missing required permission: ${permission}`);
  }
}

/** Fastify preHandler factory — the usual way routes declare their required permission. */
export function requirePermission(permission: Permission) {
  return async (request: FastifyRequest, _reply: FastifyReply) => {
    authorize(request, permission);
  };
}

/**
 * Resource-level authorization (section 14): a permission check alone
 * only proves "this role may read CRM records in general" — this
 * proves the specific record belongs to the caller's organization.
 * Call after loading the resource, before returning it.
 */
export function assertBelongsToCallerOrganization(request: FastifyRequest, resourceOrganizationId: string): void {
  if (!request.auth) {
    throw new AppError("UNAUTHORIZED", "Authentication required.");
  }
  if (request.auth.organization.id !== resourceOrganizationId) {
    recordSecurityEvent("UNAUTHORIZED_ACCESS", {
      organizationId: request.auth.organization.id,
      userId: request.auth.user.id,
      route: request.routeOptions?.url ?? request.url,
      metadata: { reason: "cross_organization_access_attempt", resourceOrganizationId },
    });
    // Same client-facing shape as "not found" — never confirm the
    // resource exists in another organization (avoids leaking existence).
    throw new AppError("NOT_FOUND", "Resource not found.");
  }
}
