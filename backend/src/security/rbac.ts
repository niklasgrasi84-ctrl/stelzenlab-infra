import type { Permission, Role } from "../types/auth.js";

/**
 * Role → permission matrix. This is the ONLY place role/permission
 * mappings are defined — authorize() below is the only function
 * allowed to consult it. Additive by design: new roles or finer-grained
 * permissions slot in here without touching any call site.
 */
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  OWNER: [
    "ai.read", "ai.use", "ai.execute",
    "crm.read", "crm.create", "crm.update", "crm.delete",
    "brain.read", "brain.create", "brain.update", "brain.delete",
    "projects.read", "projects.create", "projects.update", "projects.delete",
    "automation.read", "automation.trigger",
    "business.read",
    "infrastructure.read", "infrastructure.manage",
    "integrations.read", "integrations.manage",
    "team.read", "team.manage",
    "settings.read", "settings.manage",
  ],
  ADMIN: [
    "ai.read", "ai.use", "ai.execute",
    "crm.read", "crm.create", "crm.update", "crm.delete",
    "brain.read", "brain.create", "brain.update", "brain.delete",
    "projects.read", "projects.create", "projects.update", "projects.delete",
    "automation.read", "automation.trigger",
    "business.read",
    "infrastructure.read", "infrastructure.manage",
    "integrations.read", "integrations.manage",
    "team.read", "team.manage",
    "settings.read", "settings.manage",
  ],
  PARTNER: [
    "ai.read", "ai.use",
    "crm.read", "crm.create", "crm.update",
    "brain.read", "brain.create", "brain.update",
    "projects.read", "projects.create", "projects.update",
    "automation.read", "automation.trigger",
    "business.read",
    "infrastructure.read",
    "integrations.read",
    "team.read",
    "settings.read",
  ],
  EMPLOYEE: [
    "ai.read", "ai.use",
    "crm.read", "crm.create", "crm.update",
    "brain.read", "brain.create",
    "projects.read", "projects.create", "projects.update",
    "automation.read",
    "business.read",
    "team.read",
    "settings.read",
  ],
  VIEWER: ["ai.read", "crm.read", "brain.read", "projects.read", "automation.read", "business.read", "team.read", "settings.read"],
};

export function permissionsForRole(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

/**
 * Default-deny permission check. `permissions` should be the resolved
 * list on the caller's AuthContext, not a role — never re-derive from
 * role at the call site, always go through this.
 */
export function hasPermission(permissions: Permission[], required: Permission): boolean {
  return permissions.includes(required);
}
