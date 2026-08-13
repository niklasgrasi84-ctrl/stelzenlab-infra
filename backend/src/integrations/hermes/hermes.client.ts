import { env } from "../../config/env.js";
import { safeFetch } from "../../security/ssrf-guard.js";
import { AppError } from "../../types/errors.js";
import type { AIMessage } from "../../types/domain.js";

export async function hermesChat(messages: AIMessage[]): Promise<AIMessage> {
  if (!env.hermes.apiUrl || !env.hermes.apiKey) {
    throw new AppError("INTEGRATION_NOT_CONFIGURED", "Hermes is not configured.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);
  let res: Response;
  try {
    res = await safeFetch(`${env.hermes.apiUrl}/chat`, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.hermes.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError("INTEGRATION_UNAVAILABLE", "Hermes request failed.", err);
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) throw new AppError("AI_ERROR", `Hermes responded with status ${res.status}.`);

  const body = (await res.json()) as unknown;
  if (!body || typeof body !== "object" || !("message" in body)) {
    throw new AppError("AI_ERROR", "Hermes returned an unexpected response shape.");
  }
  return (body as { message: AIMessage }).message;
}
