import { describe, it, expect } from "vitest";
import { invokeTool } from "../src/services/ai/tool-router.js";
import { mockOrganization, findMockUserByEmail } from "../src/auth/mock-users.js";
import { permissionsForRole } from "../src/security/rbac.js";
import type { AuthContext } from "../src/types/auth.js";

function authFor(email: string): AuthContext {
  const user = findMockUserByEmail(email)!;
  return {
    user,
    organization: mockOrganization,
    permissions: permissionsForRole(user.role),
    mode: "mock",
    sessionId: "test-session",
  };
}

describe("AI tool router", () => {
  it("allows a tool when the caller has the required permission", async () => {
    const auth = authFor("niklas@stelzenlab.com"); // OWNER
    const result = await invokeTool({ tool: "crm.getLeads", args: {}, confirmed: false }, auth);
    expect(Array.isArray(result)).toBe(true);
  });

  it("denies a tool when the caller lacks the required permission", async () => {
    const auth = authFor("viewer@stelzenlab.com"); // VIEWER has no ai.use/crm.create
    await expect(invokeTool({ tool: "crm.createLead", args: { name: "x", company: "y", value: 1, currency: "EUR" }, confirmed: true }, auth)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });

  it("rejects invalid arguments against the tool's schema", async () => {
    const auth = authFor("niklas@stelzenlab.com");
    await expect(invokeTool({ tool: "crm.createLead", args: { name: "x" }, confirmed: true }, auth)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
  });

  it("rejects an unknown tool name", async () => {
    const auth = authFor("niklas@stelzenlab.com");
    await expect(invokeTool({ tool: "system.deleteEverything", args: {}, confirmed: true }, auth)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
  });

  it("requires confirmation for a MEDIUM-risk tool and rejects without it", async () => {
    const auth = authFor("niklas@stelzenlab.com");
    await expect(
      invokeTool({ tool: "crm.createLead", args: { name: "x", company: "y", value: 1, currency: "EUR" }, confirmed: false }, auth)
    ).rejects.toMatchObject({ code: "CONFIRMATION_REQUIRED" });
  });

  it("succeeds for a MEDIUM-risk tool once confirmed", async () => {
    const auth = authFor("niklas@stelzenlab.com");
    const result = (await invokeTool(
      { tool: "crm.createLead", args: { name: "x", company: "y", value: 1, currency: "EUR" }, confirmed: true },
      auth
    )) as { id: string };
    expect(result.id).toContain("lead_");
  });

  it("a LOW-risk tool never requires confirmation", async () => {
    const auth = authFor("niklas@stelzenlab.com");
    const result = await invokeTool({ tool: "business.getMetrics", args: {}, confirmed: false }, auth);
    expect(Array.isArray(result)).toBe(true);
  });
});
