import type { ID, ISODateString } from "./common";

export type AutomationStatus = "active" | "paused" | "error" | "not_configured";

export interface Automation {
  id: ID;
  name: string;
  description: string;
  status: AutomationStatus;
  lastRunAt?: ISODateString;
  successRate?: number;
  runsLast30d?: number;
  trigger: string;
}
