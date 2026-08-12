import { buildApp } from "../src/app.js";

export async function createTestApp() {
  const app = await buildApp();
  await app.ready();
  return app;
}

type MockEmail = "niklas@stelzenlab.com" | "jonas@stelzenlab.com" | "employee@stelzenlab.com" | "viewer@stelzenlab.com";

export async function loginAs(app: Awaited<ReturnType<typeof buildApp>>, email: MockEmail): Promise<string> {
  const res = await app.inject({
    method: "POST",
    url: "/api/v1/auth/login",
    payload: { email, password: "anything" },
  });
  if (res.statusCode !== 200) {
    throw new Error(`login failed for ${email}: ${res.statusCode} ${res.body}`);
  }
  return (res.json() as { token: string }).token;
}

export function authHeader(token: string) {
  return { authorization: `Bearer ${token}` };
}
