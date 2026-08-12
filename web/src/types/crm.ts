import type { ID, ISODateString } from "./common";

export type PipelineStage =
  | "new"
  | "contacted"
  | "interested"
  | "appointment"
  | "proposal"
  | "customer"
  | "lost";

export interface Lead {
  id: ID;
  name: string;
  company: string;
  email?: string;
  phone?: string;
  stage: PipelineStage;
  value: number;
  currency: string;
  lastContactAt?: ISODateString;
  nextAction?: string;
  source?: string;
  ownerId?: ID;
}

export interface Customer {
  id: ID;
  name: string;
  company: string;
  contactEmail?: string;
  contactPhone?: string;
  status: "active" | "at_risk" | "churned";
  revenue: number;
  currency: string;
  lastActivityAt?: ISODateString;
  since?: ISODateString;
}

export interface Deal {
  id: ID;
  title: string;
  leadId?: ID;
  customerId?: ID;
  stage: PipelineStage;
  value: number;
  currency: string;
  expectedCloseAt?: ISODateString;
}

export interface CrmTask {
  id: ID;
  title: string;
  relatedTo?: { type: "lead" | "customer" | "deal"; id: ID };
  dueAt?: ISODateString;
  done: boolean;
}
