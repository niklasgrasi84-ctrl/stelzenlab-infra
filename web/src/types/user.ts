import type { ID, ISODateString } from "./common";

/**
 * Roles are ordered by privilege, broadest to narrowest.
 * Designed to scale from a 2-person founding team to a full org.
 */
export type Role = "owner" | "admin" | "partner" | "employee" | "viewer";

export type Permission =
  | "crm.read"
  | "crm.write"
  | "brain.read"
  | "brain.write"
  | "business.read"
  | "infrastructure.read"
  | "infrastructure.manage"
  | "ai.use"
  | "settings.manage"
  | "team.manage";

export interface Organization {
  id: ID;
  name: string;
  slug: string;
  createdAt: ISODateString;
}

export interface User {
  id: ID;
  organizationId: ID;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  title?: string;
  createdAt: ISODateString;
}

export interface AuthSession {
  user: User;
  organization: Organization;
  permissions: Permission[];
  mode: "demo" | "supabase";
}
