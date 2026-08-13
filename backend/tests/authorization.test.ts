import { describe, it, expect, beforeAll } from "vitest";
import { createTestApp, loginAs, authHeader } from "./helpers.js";
import type { FastifyInstance } from "fastify";

describe("authorization (RBAC)", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = (await createTestApp()) as unknown as FastifyInstance;
  });

  it("owner can read and write CRM data", async () => {
    const token = await loginAs(app as never, "niklas@stelzenlab.com");

    const read = await app.inject({ method: "GET", url: "/api/v1/crm/leads", headers: authHeader(token) });
    expect(read.statusCode).toBe(200);

    const write = await app.inject({
      method: "POST",
      url: "/api/v1/crm/leads",
      headers: authHeader(token),
      payload: { name: "Test", company: "Test GmbH", value: 100, currency: "EUR" },
    });
    expect(write.statusCode).toBe(201);
  });

  it("employee can read and write CRM but cannot trigger automations", async () => {
    const token = await loginAs(app as never, "employee@stelzenlab.com");

    const write = await app.inject({
      method: "POST",
      url: "/api/v1/crm/leads",
      headers: authHeader(token),
      payload: { name: "Test", company: "Test GmbH", value: 100, currency: "EUR" },
    });
    expect(write.statusCode).toBe(201);

    const trigger = await app.inject({
      method: "POST",
      url: "/api/v1/automations/trigger",
      headers: authHeader(token),
      payload: { workflow: "WORKFLOW_LEAD_FOLLOWUP", confirmed: true },
    });
    expect(trigger.statusCode).toBe(403);
    expect(trigger.json().error.code).toBe("FORBIDDEN");
  });

  it("viewer can read CRM but cannot create leads (default deny)", async () => {
    const token = await loginAs(app as never, "viewer@stelzenlab.com");

    const read = await app.inject({ method: "GET", url: "/api/v1/crm/leads", headers: authHeader(token) });
    expect(read.statusCode).toBe(200);

    const write = await app.inject({
      method: "POST",
      url: "/api/v1/crm/leads",
      headers: authHeader(token),
      payload: { name: "Test", company: "Test GmbH", value: 100, currency: "EUR" },
    });
    expect(write.statusCode).toBe(403);
    expect(write.json().error.code).toBe("FORBIDDEN");
  });

  it("viewer has no ai.use permission and is denied the AI surface entirely", async () => {
    const token = await loginAs(app as never, "viewer@stelzenlab.com");
    const res = await app.inject({ method: "GET", url: "/api/v1/ai/tools", headers: authHeader(token) });
    expect(res.statusCode).toBe(403);
  });

  it("unknown/unlisted permission is denied by default (default-deny, not default-allow)", async () => {
    const token = await loginAs(app as never, "viewer@stelzenlab.com");
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/infrastructure/servers",
      headers: authHeader(token),
    });
    // VIEWER has no infrastructure.read in the matrix — must be denied.
    expect(res.statusCode).toBe(403);
  });
});
