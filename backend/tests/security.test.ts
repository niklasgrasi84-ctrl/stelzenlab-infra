import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";
import { createTestApp, loginAs, authHeader } from "./helpers.js";
import { assertBelongsToCallerOrganization } from "../src/security/authorize.js";
import { isHostAllowed, safeFetch } from "../src/security/ssrf-guard.js";
import { verifyWebhookSignature } from "../src/security/webhook.js";
import type { FastifyInstance, FastifyRequest } from "fastify";
import type { AuthContext } from "../src/types/auth.js";

describe("security: unauthorized access", () => {
  it("every protected route rejects requests with no token at all", async () => {
    const app = (await createTestApp()) as unknown as FastifyInstance;
    for (const url of ["/api/v1/crm/leads", "/api/v1/brain/search?q=x", "/api/v1/projects", "/api/v1/ai/tools"]) {
      const res = await app.inject({ method: "GET", url });
      expect(res.statusCode, `${url} should be 401 with no token`).toBe(401);
    }
  });
});

describe("security: privilege escalation", () => {
  it("a VIEWER cannot trigger a MEDIUM-risk action regardless of confirmation", async () => {
    const app = (await createTestApp()) as unknown as FastifyInstance;
    const token = await loginAs(app as never, "viewer@stelzenlab.com");
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/automations/trigger",
      headers: authHeader(token),
      payload: { workflow: "WORKFLOW_LEAD_FOLLOWUP", confirmed: true },
    });
    expect(res.statusCode).toBe(403);
  });
});

describe("security: cross-organization access", () => {
  it("assertBelongsToCallerOrganization rejects a resource from a different organization", () => {
    const auth: AuthContext = {
      user: { id: "u1", organizationId: "org_a", email: "a@example.com", name: "A", role: "OWNER" },
      organization: { id: "org_a", name: "Org A", slug: "org-a" },
      permissions: [],
      mode: "mock",
      sessionId: "s1",
    };
    const fakeRequest = { auth, routeOptions: { url: "/test" }, url: "/test" } as unknown as FastifyRequest;

    expect(() => assertBelongsToCallerOrganization(fakeRequest, "org_a")).not.toThrow();
    expect(() => assertBelongsToCallerOrganization(fakeRequest, "org_b")).toThrow(
      expect.objectContaining({ code: "NOT_FOUND" })
    );
  });
});

describe("security: SSRF protection", () => {
  it("blocks a request to a non-allowlisted host", () => {
    expect(isHostAllowed("https://evil.example.com/steal-data")).toBe(false);
  });

  it("safeFetch throws rather than reaching a non-allowlisted host", async () => {
    await expect(safeFetch("https://evil.example.com/steal-data")).rejects.toMatchObject({
      code: "INTEGRATION_UNAVAILABLE",
    });
  });
});

describe("security: webhook signatures", () => {
  const secret = "test-webhook-secret";

  it("accepts a correctly signed, fresh payload", () => {
    const body = JSON.stringify({ event: "workflow.completed" });
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
    expect(verifyWebhookSignature(body, signature, timestamp, secret)).toBe(true);
  });

  it("rejects a tampered payload", () => {
    const body = JSON.stringify({ event: "workflow.completed" });
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
    const tamperedBody = JSON.stringify({ event: "workflow.completed", amount: 1000000 });
    expect(verifyWebhookSignature(tamperedBody, signature, timestamp, secret)).toBe(false);
  });

  it("rejects a stale timestamp (replay protection)", () => {
    const body = JSON.stringify({ event: "workflow.completed" });
    const staleTimestamp = String(Math.floor(Date.now() / 1000) - 60 * 60); // 1 hour old
    const signature = createHmac("sha256", secret).update(`${staleTimestamp}.${body}`).digest("hex");
    expect(verifyWebhookSignature(body, signature, staleTimestamp, secret)).toBe(false);
  });

  it("rejects a signature signed with the wrong secret", () => {
    const body = JSON.stringify({ event: "workflow.completed" });
    const timestamp = String(Math.floor(Date.now() / 1000));
    const wrongSignature = createHmac("sha256", "wrong-secret").update(`${timestamp}.${body}`).digest("hex");
    expect(verifyWebhookSignature(body, wrongSignature, timestamp, secret)).toBe(false);
  });
});
