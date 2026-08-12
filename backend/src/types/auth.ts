/**
 * Roles are ordered by privilege, broadest to narrowest. Designed to
 * scale from a 2-person founding team to a full org — never hardcode
 * "the current user", always go through Organization → Users → Roles.
 */
export type Role = "OWNER" | "ADMIN" | "PARTNER" | "EMPLOYEE" | "VIEWER";

/**
 * The full permission catalog. `authorize()` in security/rbac.ts is the
 * only function allowed to check these — never compare roles directly
 * in a route handler.
 */
export type Permission =
  | "ai.read"
  | "ai.use"
  | "ai.execute"
  | "crm.read"
  | "crm.create"
  | "crm.update"
  | "crm.delete"
  | "brain.read"
  | "brain.create"
  | "brain.update"
  | "brain.delete"
  | "projects.read"
  | "projects.create"
  | "projects.update"
  | "projects.delete"
  | "automation.read"
  | "automation.trigger"
  | "business.read"
  | "infrastructure.read"
  | "infrastructure.manage"
  | "integrations.read"
  | "integrations.manage"
  | "team.read"
  | "team.manage"
  | "settings.read"
  | "settings.manage";

export interface Organization {
  id: string;
  name: string;
  slug: string;
}

export interface User {
  id: string;
  organizationId: string;
  email: string;
  name: string;
  role: Role;
}

/**
 * What every authenticated request carries after the auth preHandler
 * runs. Decorated onto `request.auth` — never trust anything else on
 * the request for identity/authorization decisions.
 */
export interface AuthContext {
  user: User;
  organization: Organization;
  permissions: Permission[];
  /** "mock" while MOCK_MODE is on or Supabase isn't configured; "supabase" once real auth is live. */
  mode: "mock" | "supabase";
  /** Opaque token identifier for audit correlation — never the raw token. */
  sessionId: string;
}
