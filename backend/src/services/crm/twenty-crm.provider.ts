import { integrationAvailability } from "../../config/env.js";
import type { Customer, Lead } from "../../types/domain.js";
import type { CreateLeadInput } from "../../validation/crm.schema.js";
import { twentyClient } from "../../integrations/twenty/twenty.client.js";
import { AppError } from "../../types/errors.js";
import type { CRMProvider } from "./types.js";

/**
 * Real Twenty CRM connection. Not exercised until MOCK_MODE=false and
 * TWENTY_CRM_API_URL/KEY are set. TODO: replace the placeholder mapping
 * below with Twenty's actual person/company field names once a real
 * instance is connected — that's the only thing that needs to change.
 */
export class TwentyCRMProvider implements CRMProvider {
  readonly key = "twenty" as const;

  getStatus() {
    return integrationAvailability.twentyCrm ? ("CONNECTED" as const) : ("NOT_CONFIGURED" as const);
  }

  async getLeads(organizationId: string): Promise<Lead[]> {
    const { data } = await twentyClient.listPeople();
    // TODO: map Twenty's actual person shape. Placeholder mapping guards
    // against missing fields rather than trusting the upstream blindly.
    return data.filter(isRecord).map((p) => mapPersonToLead(p, organizationId));
  }

  async getCustomer(organizationId: string, id: string): Promise<Customer | null> {
    const { data } = await twentyClient.listCompanies();
    const match = data.filter(isRecord).find((c) => c.id === id);
    return match ? mapCompanyToCustomer(match, organizationId) : null;
  }

  async createLead(organizationId: string, input: CreateLeadInput): Promise<Lead> {
    const { data } = await twentyClient.createPerson({ name: input.name, company: input.company, email: input.email });
    if (!isRecord(data)) throw new AppError("CRM_ERROR", "Unexpected response creating lead.");
    return mapPersonToLead(data, organizationId);
  }

  async updateLead(): Promise<Lead | null> {
    throw new AppError("CRM_ERROR", "updateLead is not implemented for the Twenty provider yet.");
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function mapPersonToLead(p: Record<string, unknown>, organizationId: string): Lead {
  return {
    id: String(p.id ?? ""),
    organizationId,
    name: String(p.name ?? "Unknown"),
    company: String(p.company ?? ""),
    email: typeof p.email === "string" ? p.email : undefined,
    stage: "new",
    value: typeof p.value === "number" ? p.value : 0,
    currency: "EUR",
  };
}

function mapCompanyToCustomer(c: Record<string, unknown>, organizationId: string): Customer {
  return {
    id: String(c.id ?? ""),
    organizationId,
    name: String(c.name ?? "Unknown"),
    company: String(c.name ?? ""),
    status: "active",
    revenue: typeof c.revenue === "number" ? c.revenue : 0,
    currency: "EUR",
  };
}
