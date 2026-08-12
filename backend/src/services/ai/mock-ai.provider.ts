import { randomUUID } from "node:crypto";
import type { AIMessage } from "../../types/domain.js";
import type { AIProvider } from "./types.js";

export class MockAIProvider implements AIProvider {
  readonly key = "mock" as const;

  getStatus() {
    return "MOCK" as const;
  }

  async chat(messages: AIMessage[]): Promise<AIMessage> {
    const last = [...messages].reverse().find((m) => m.role === "user");
    const content = last
      ? `(mock) I received: "${last.content}". Hermes isn't connected yet — set HERMES_API_URL and HERMES_API_KEY, and disable MOCK_MODE, to go live.`
      : "(mock) Hermes is running in demo mode.";
    return { id: randomUUID(), role: "assistant", content, createdAt: new Date().toISOString() };
  }
}
