import type { ID, ISODateString } from "./common";

export type NotificationKind =
  | "crm_lead"
  | "automation_failed"
  | "appointment"
  | "ai_task"
  | "infrastructure_warning"
  | "system";

export interface AppNotification {
  id: ID;
  kind: NotificationKind;
  title: string;
  body?: string;
  createdAt: ISODateString;
  read: boolean;
  href?: string;
}
