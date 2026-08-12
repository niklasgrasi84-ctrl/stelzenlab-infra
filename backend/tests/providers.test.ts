import { describe, it, expect } from "vitest";
import { MockCRMProvider } from "../src/services/crm/mock-crm.provider.js";
import { TwentyCRMProvider } from "../src/services/crm/twenty-crm.provider.js";
import { MockAIProvider } from "../src/services/ai/mock-ai.provider.js";
import { getCRMProvider } from "../src/services/crm/crm.service.js";

describe("providers", () => {
  it("mock CRM provider returns seeded leads for an organization", async () => {
    const provider = new MockCRMProvider();
    const leads = await provider.getLeads("org_test");
    expect(leads.length).toBeGreaterThan(0);
    expect(leads[0]?.organizationId).toBe("org_test");
  });

  it("mock CRM provider reports MOCK status", () => {
    expect(new MockCRMProvider().getStatus()).toBe("MOCK");
  });

  it("real Twenty CRM provider reports NOT_CONFIGURED when unconfigured", () => {
    expect(new TwentyCRMProvider().getStatus()).toBe("NOT_CONFIGURED");
  });

  it("real Twenty CRM provider throws INTEGRATION_NOT_CONFIGURED rather than silently failing", async () => {
    const provider = new TwentyCRMProvider();
    await expect(provider.getLeads("org_test")).rejects.toMatchObject({ code: "INTEGRATION_NOT_CONFIGURED" });
  });

  it("mock AI provider answers without any network access", async () => {
    const provider = new MockAIProvider();
    const reply = await provider.chat([{ id: "1", role: "user", content: "hi", createdAt: new Date().toISOString() }]);
    expect(reply.role).toBe("assistant");
    expect(reply.content).toContain("mock");
  });

  it("crm.service resolves to the mock provider under MOCK_MODE (default test env)", () => {
    expect(getCRMProvider().key).toBe("mock");
  });
});
