/**
 * Shared primitive types used across domain models.
 */

export type ID = string;
export type ISODateString = string;

/** Lifecycle status of an external integration/provider. */
export type IntegrationStatus =
  | "connected"
  | "disconnected"
  | "not_configured"
  | "error"
  | "coming_soon";

/** Whether a data source is serving real or mock/demo data. */
export type DataMode = "live" | "demo";

export interface StatusInfo {
  status: IntegrationStatus;
  mode: DataMode;
  message?: string;
}
