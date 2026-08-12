import type { Permission, Role } from "@/types";

/**
 * Role → permission matrix. Additive by design: as Stelzen Lab grows
 * from 2 to 50 people, new roles or finer-grained permissions can be
 * added here without touching call sites — every check goes through
 * `hasPermission()`, never a raw role comparison.
 */
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  owner: [
    "crm.read",
    "crm.write",
    "brain.read",
    "brain.write",
    "business.read",
    "infrastructure.read",
    "infrastructure.manage",
    "ai.use",
    "settings.manage",
    "team.manage",
  ],
  admin: [
    "crm.read",
    "crm.write",
    "brain.read",
    "brain.write",
    "business.read",
    "infrastructure.read",
    "infrastructure.manage",
    "ai.use",
    "settings.manage",
    "team.manage",
  ],
  partner: [
    "crm.read",
    "crm.write",
    "brain.read",
    "brain.write",
    "business.read",
    "infrastructure.read",
    "ai.use",
  ],
  employee: ["crm.read", "crm.write", "brain.read", "ai.use"],
  viewer: ["crm.read", "brain.read", "business.read"],
};

export function permissionsForRole(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function hasPermission(permissions: Permission[], permission: Permission): boolean {
  return permissions.includes(permission);
}
