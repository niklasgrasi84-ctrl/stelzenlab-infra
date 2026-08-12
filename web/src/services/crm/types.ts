import type { Customer, CrmTask, Deal, IntegrationStatus, Lead } from "@/types";

/**
 * Provider-agnostic CRM contract. Twenty CRM natively speaks
 * "contacts" and "companies" — TwentyProvider maps those onto our
 * Lead/Customer/Deal domain model so the rest of the app never has to
 * know which CRM is behind it.
 */
export interface CRMProvider {
  readonly key: string;
  getLeads(): Promise<Lead[]>;
  getCustomers(): Promise<Customer[]>;
  getDeals(): Promise<Deal[]>;
  getTasks(): Promise<CrmTask[]>;
  getStatus(): IntegrationStatus;
}
