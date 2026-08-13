import { describe, it, expect, beforeAll } from "vitest";
import { createTestApp } from "./helpers.js";
import type { FastifyInstance } from "fastify";

describe("rate limiting", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = (await createTestApp()) as unknown as FastifyInstance;
  });

  it("allows requests within the limit and blocks once exceeded", async () => {
    // /auth/login uses the stricter auth rate-limit tier (RATE_LIMIT_AUTH_MAX, default 10).
    const results: number[] = [];
    for (let i = 0; i < 12; i++) {
      const res = await app.inject({
        method: "POST",
        url: "/api/v1/auth/login",
        payload: { email: "nobody@example.com", password: "x" }, // invalid creds — we only care about the rate-limit layer
      });
      results.push(res.statusCode);
    }

    // Every request under the limit should be a normal 401 (invalid creds,
    // not blocked); once the limit is exceeded, later requests are 429.
    expect(results.filter((s) => s === 429).length).toBeGreaterThan(0);
    expect(results.slice(0, 10).every((s) => s === 401)).toBe(true);
  });
});
