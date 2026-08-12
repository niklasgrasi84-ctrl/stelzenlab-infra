import "server-only";
import type { Customer, CrmTask, Deal, Lead } from "@/types";
import { env } from "@/config/environment";
import type { CRMProvider } from "./types";

/**
 * Real Twenty CRM connection. Not exercised until TWENTY_CRM_API_URL
 * and TWENTY_CRM_API_KEY are set. Twenty exposes a REST + GraphQL API;
 * this assumes the REST core-api shape (Bearer auth, /companies,
 * /people, /opportunities, /tasks). Adjust the endpoints/mapping here
 * once a real Twenty instance is connected — no other file changes.
 */
export class TwentyCRMProvider implements CRMProvider {
  readonly key = "twenty";

  getStatus() {
    return env.twentyCrm.apiUrl && env.twentyCrm.apiKey ? ("connected" as const) : ("not_configured" as const);
  }

  private assertConfigured() {
    if (!env.twentyCrm.apiUrl || !env.twentyCrm.apiKey) {
      throw new Error("Twenty CRM is not configured. Set TWENTY_CRM_API_URL and TWENTY_CRM_API_KEY.");
    }
  }

  private async request<T>(path: string): Promise<T> {
    this.assertConfigured();
    const res = await fetch(`${env.twentyCrm.apiUrl}${path}`, {
      headers: { Authorization: `Bearer ${env.twentyCrm.apiKey}` },
    });
    if (!res.ok) throw new Error(`Twenty CRM request to ${path} failed with status ${res.status}`);
    return res.json();
  }

  async getLeads(): Promise<Lead[]> {
    // TODO: map Twenty "people" (status != won) onto Lead[] once connected.
    return this.request<Lead[]>("/people");
  }

  async getCustomers(): Promise<Customer[]> {
    // TODO: map Twenty "companies" with a won opportunity onto Customer[].
    return this.request<Customer[]>("/companies");
  }

  async getDeals(): Promise<Deal[]> {
    return this.request<Deal[]>("/opportunities");
  }

  async getTasks(): Promise<CrmTask[]> {
    return this.request<CrmTask[]>("/tasks");
  }
}
