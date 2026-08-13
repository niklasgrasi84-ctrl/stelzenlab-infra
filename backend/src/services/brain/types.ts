import type { KnowledgeItem } from "../../types/domain.js";
import type { IntegrationStatus } from "../../types/integration.js";

export interface BrainProvider {
  readonly key: "mock" | "supabase";
  search(organizationId: string, query: string): Promise<KnowledgeItem[]>;
  getItem(organizationId: string, id: string): Promise<KnowledgeItem | null>;
  getStatus(): IntegrationStatus;
}
