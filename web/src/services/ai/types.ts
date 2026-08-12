import type { AIMessage, AIResponse, IntegrationStatus } from "@/types";

/**
 * Every AI backend (Hermes, a future direct OpenAI/Anthropic provider,
 * a local LLM, or the mock) implements this. UI and API routes talk to
 * `ai.service.ts`, never to a concrete provider — see architectural
 * principle in docs/architecture.md.
 */
export interface AIProvider {
  readonly key: string;
  chat(messages: AIMessage[]): Promise<AIResponse>;
  stream(messages: AIMessage[]): AsyncIterable<string>;
  getStatus(): IntegrationStatus;
}
