import type { Customer, Lead } from "../../types/domain.js";
import type { IntegrationStatus } from "../../types/integration.js";
import type { CreateLeadInput, UpdateLeadInput } from "../../validation/crm.schema.js";

export interface CRMProvider {
  readonly key: "mock" | "twenty";
  getLeads(organizationId: string): Promise<Lead[]>;
  getCustomer(organizationId: string, id: string): Promise<Customer | null>;
  createLead(organizationId: string, input: CreateLeadInput): Promise<Lead>;
  updateLead(organizationId: string, id: string, input: UpdateLeadInput): Promise<Lead | null>;
  getStatus(): IntegrationStatus;
}
