export type IntegrationStatus = "CONNECTED" | "DISCONNECTED" | "NOT_CONFIGURED" | "ERROR" | "MOCK";

export interface IntegrationStatusInfo {
  key: string;
  name: string;
  status: IntegrationStatus;
  /** Non-secret endpoint, safe to expose (e.g. a base URL) — never a key or token. */
  publicEndpoint?: string;
}
