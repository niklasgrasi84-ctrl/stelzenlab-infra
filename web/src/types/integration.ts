import type { IntegrationStatus } from "./common";

export type IntegrationCategory =
  | "ai"
  | "database"
  | "crm"
  | "automation"
  | "infrastructure"
  | "productivity";

/** A single integration/provider slot, independent of its concrete implementation. */
export interface IntegrationDefinition {
  key: string;
  name: string;
  category: IntegrationCategory;
  description: string;
  status: IntegrationStatus;
  /** Env var names required to configure this integration (names only, never values). */
  requiredEnvVars: string[];
  /** Public, non-secret endpoint to display when configured (e.g. a base URL). */
  publicEndpoint?: string;
  docsAnchor?: string;
}
