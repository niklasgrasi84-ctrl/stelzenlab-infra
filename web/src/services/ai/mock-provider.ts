import type { AIMessage, AIResponse } from "@/types";
import { hermesCannedResponses, hermesFallbackResponse } from "@/mock/hermes";
import type { AIProvider } from "./types";

function pickResponse(messages: AIMessage[]): string {
  const lastUserMessage = [...messages].reverse().find((m) => m.role === "user");
  const text = lastUserMessage?.content ?? "";
  const match = hermesCannedResponses.find((c) => c.match.test(text));
  return match?.response ?? hermesFallbackResponse;
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Deterministic, local, network-free stand-in for Hermes. */
export class MockAIProvider implements AIProvider {
  readonly key = "mock";

  getStatus() {
    return "coming_soon" as const;
  }

  async chat(messages: AIMessage[]): Promise<AIResponse> {
    await wait(400);
    const content = pickResponse(messages);
    return {
      message: {
        id: `msg_${Date.now()}`,
        role: "assistant",
        content,
        createdAt: new Date().toISOString(),
      },
    };
  }

  async *stream(messages: AIMessage[]): AsyncIterable<string> {
    const content = pickResponse(messages);
    const words = content.split(" ");
    for (const word of words) {
      await wait(18 + Math.random() * 30);
      yield word + " ";
    }
  }
}
