import "server-only";
import type { AIMessage, AIResponse } from "@/types";
import { env } from "@/config/environment";
import type { AIProvider } from "./types";

/**
 * Real Hermes connection. Not exercised until HERMES_API_URL and
 * HERMES_API_KEY are set — see .env.example / docs/integrations.md.
 * Contract assumed: POST {HERMES_API_URL}/chat, JSON { messages },
 * Bearer auth. Adjust to Hermes' actual API once it's finalized —
 * this is the only file that needs to change.
 */
export class HermesProvider implements AIProvider {
  readonly key = "hermes";

  getStatus() {
    return env.hermes.apiUrl && env.hermes.apiKey ? ("connected" as const) : ("not_configured" as const);
  }

  private assertConfigured() {
    if (!env.hermes.apiUrl || !env.hermes.apiKey) {
      throw new Error("Hermes is not configured. Set HERMES_API_URL and HERMES_API_KEY.");
    }
  }

  async chat(messages: AIMessage[]): Promise<AIResponse> {
    this.assertConfigured();
    const res = await fetch(`${env.hermes.apiUrl}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.hermes.apiKey}`,
      },
      body: JSON.stringify({ messages }),
    });
    if (!res.ok) {
      throw new Error(`Hermes request failed with status ${res.status}`);
    }
    return res.json();
  }

  async *stream(messages: AIMessage[]): AsyncIterable<string> {
    this.assertConfigured();
    const res = await fetch(`${env.hermes.apiUrl}/chat/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.hermes.apiKey}`,
      },
      body: JSON.stringify({ messages }),
    });
    if (!res.ok || !res.body) {
      throw new Error(`Hermes stream failed with status ${res.status}`);
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      yield decoder.decode(value, { stream: true });
    }
  }
}
