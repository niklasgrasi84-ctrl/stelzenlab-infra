import { describe, it, expect, beforeAll } from "vitest";
import { createTestApp, loginAs, authHeader } from "./helpers.js";
import type { FastifyInstance } from "fastify";

describe("input validation", () => {
  let app: FastifyInstance;
  let token: string;

  beforeAll(async () => {
    app = (await createTestApp()) as unknown as FastifyInstance;
    token = await loginAs(app as never, "niklas@stelzenlab.com");
  });

  it("accepts a valid lead payload", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/crm/leads",
      headers: authHeader(token),
      payload: { name: "Valid Lead", company: "Valid Co", value: 500, currency: "EUR" },
    });
    expect(res.statusCode).toBe(201);
  });

  it("rejects a malformed lead payload (missing required fields)", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/crm/leads",
      headers: authHeader(token),
      payload: { name: "No company or value" },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe("VALIDATION_ERROR");
  });

  it("rejects an oversized field", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/crm/leads",
      headers: authHeader(token),
      payload: { name: "x".repeat(5000), company: "Test", value: 1, currency: "EUR" },
    });
    expect(res.statusCode).toBe(400);
  });

  it("rejects an invalid email format", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/crm/leads",
      headers: authHeader(token),
      payload: { name: "Test", company: "Test", value: 1, currency: "EUR", email: "not-an-email" },
    });
    expect(res.statusCode).toBe(400);
  });

  it("rejects a negative value (out of allowed range)", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/crm/leads",
      headers: authHeader(token),
      payload: { name: "Test", company: "Test", value: -100, currency: "EUR" },
    });
    expect(res.statusCode).toBe(400);
  });
});
