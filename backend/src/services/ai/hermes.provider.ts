import { integrationAvailability } from "../../config/env.js";
import type { AIMessage } from "../../types/domain.js";
import { hermesChat } from "../../integrations/hermes/hermes.client.js";
import type { AIProvider } from "./types.js";

export class HermesProvider implements AIProvider {
  readonly key = "hermes" as const;

  getStatus() {
    return integrationAvailability.hermes ? ("CONNECTED" as const) : ("NOT_CONFIGURED" as const);
  }

  chat(messages: AIMessage[]): Promise<AIMessage> {
    return hermesChat(messages);
  }
}
