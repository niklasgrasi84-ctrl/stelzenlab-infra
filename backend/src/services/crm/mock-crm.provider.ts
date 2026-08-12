import { randomUUID } from "node:crypto";
import type { Customer, Lead } from "../../types/domain.js";
import type { CreateLeadInput, UpdateLeadInput } from "../../validation/crm.schema.js";
import type { CRMProvider } from "./types.js";

const mockLeadsByOrg = new Map<string, Lead[]>();
const mockCustomersByOrg = new Map<string, Customer[]>();

function seed(organizationId: string): Lead[] {
  if (!mockLeadsByOrg.has(organizationId)) {
    mockLeadsByOrg.set(organizationId, [
      {
        id: "lead_dachdecker_schmidt",
        organizationId,
        name: "Markus Schmidt",
        company: "Dachdecker Schmidt GmbH",
        email: "info@dachdecker-schmidt.de",
        stage: "new",
        value: 2400,
        currency: "EUR",
        nextAction: "Erstgespräch vereinbaren",
      },
      {
        id: "lead_elektro_meier",
        organizationId,
        name: "Anna Meier",
        company: "Elektro Meier",
        stage: "contacted",
        value: 1800,
        currency: "EUR",
        nextAction: "Follow-up Anruf",
      },
    ]);
    mockCustomersByOrg.set(organizationId, [
      {
        id: "cust_gartenbau_neumann",
        organizationId,
        name: "Lena Neumann",
        company: "Gartenbau Neumann",
        contactEmail: "lena@gartenbau-neumann.de",
        status: "active",
        revenue: 1900,
        currency: "EUR",
      },
    ]);
  }
  return mockLeadsByOrg.get(organizationId)!;
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class MockCRMProvider implements CRMProvider {
  readonly key = "mock" as const;

  getStatus() {
    return "MOCK" as const;
  }

  async getLeads(organizationId: string): Promise<Lead[]> {
    await wait(30);
    return seed(organizationId);
  }

  async getCustomer(organizationId: string, id: string): Promise<Customer | null> {
    await wait(30);
    seed(organizationId);
    return mockCustomersByOrg.get(organizationId)?.find((c) => c.id === id) ?? null;
  }

  async createLead(organizationId: string, input: CreateLeadInput): Promise<Lead> {
    await wait(30);
    const leads = seed(organizationId);
    const lead: Lead = {
      id: `lead_${randomUUID()}`,
      organizationId,
      name: input.name,
      company: input.company,
      email: input.email,
      phone: input.phone,
      stage: "new",
      value: input.value,
      currency: input.currency,
      nextAction: input.nextAction,
    };
    leads.push(lead);
    return lead;
  }

  async updateLead(organizationId: string, id: string, input: UpdateLeadInput): Promise<Lead | null> {
    await wait(30);
    const leads = seed(organizationId);
    const lead = leads.find((l) => l.id === id);
    if (!lead) return null;
    Object.assign(lead, input);
    return lead;
  }
}
