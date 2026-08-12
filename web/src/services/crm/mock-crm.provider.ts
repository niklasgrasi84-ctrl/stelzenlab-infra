import { mockCustomers, mockDeals, mockLeads } from "@/mock/leads";
import type { CRMProvider } from "./types";

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class MockCRMProvider implements CRMProvider {
  readonly key = "mock";

  getStatus() {
    return "coming_soon" as const;
  }

  async getLeads() {
    await wait(150);
    return mockLeads;
  }

  async getCustomers() {
    await wait(150);
    return mockCustomers;
  }

  async getDeals() {
    await wait(150);
    return mockDeals;
  }

  async getTasks() {
    await wait(150);
    return [];
  }
}
