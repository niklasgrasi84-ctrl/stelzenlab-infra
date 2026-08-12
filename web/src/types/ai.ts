import type { ID, ISODateString } from "./common";

export type MessageRole = "user" | "assistant" | "system";

export interface AIMessage {
  id: ID;
  role: MessageRole;
  content: string;
  createdAt: ISODateString;
  /** Names of tools invoked to produce this message, once tool-calling is wired up. */
  toolCalls?: AIToolCall[];
}

export interface AIToolCall {
  id: ID;
  name: string;
  args: Record<string, unknown>;
  result?: unknown;
}

export interface AIResponse {
  message: AIMessage;
}

/** Names of the future Hermes tool-router tools. Not callable yet — reserved for the AI service layer. */
export type AIToolName =
  | "searchCRM"
  | "getCustomer"
  | "createLead"
  | "updateLead"
  | "searchCompanyBrain"
  | "getDocument"
  | "getProject"
  | "createTask"
  | "getAutomationStatus"
  | "triggerAutomation"
  | "getInfrastructureStatus"
  | "getBusinessMetrics";
