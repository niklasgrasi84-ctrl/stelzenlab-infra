import type { AIMessage } from "../../types/domain.js";
import type { IntegrationStatus } from "../../types/integration.js";

export interface AIProvider {
  readonly key: "mock" | "hermes";
  chat(messages: AIMessage[]): Promise<AIMessage>;
  getStatus(): IntegrationStatus;
}
