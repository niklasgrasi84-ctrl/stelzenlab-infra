import { describe, it, expect, beforeAll } from "vitest";
import { createTestApp, authHeader } from "./helpers.js";
import type { FastifyInstance } from "fastify";

describe("authentication", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = (await createTestApp()) as unknown as FastifyInstance;
  });

  it("valid login returns a token and session info", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "niklas@stelzenlab.com", password: "anything" },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.token).toBeTypeOf("string");
    expect(body.user.role).toBe("OWNER");
    expect(body.permissions).toContain("crm.read");
  });

  it("invalid login (unknown user) is rejected", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "nobody@example.com", password: "x" },
    });
    expect(res.statusCode).toBe(401);
    expect(res.json().error.code).toBe("UNAUTHORIZED");
  });

  it("malformed login body is rejected with VALIDATION_ERROR", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "not-an-email" },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe("VALIDATION_ERROR");
  });

  it("protected route without a token is rejected", async () => {
    const res = await app.inject({ method: "GET", url: "/api/v1/auth/session" });
    expect(res.statusCode).toBe(401);
    expect(res.json().error.code).toBe("UNAUTHORIZED");
  });

  it("protected route with an invalid/expired-looking token is rejected", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/auth/session",
      headers: authHeader("this.is.not.a.valid.jwt"),
    });
    expect(res.statusCode).toBe(401);
  });

  it("protected route with a valid token succeeds", async () => {
    const login = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "niklas@stelzenlab.com", password: "x" },
    });
    const token = login.json().token as string;

    const res = await app.inject({ method: "GET", url: "/api/v1/auth/session", headers: authHeader(token) });
    expect(res.statusCode).toBe(200);
    expect(res.json().user.email).toBe("niklas@stelzenlab.com");
  });
});
