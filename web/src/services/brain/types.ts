import type { IntegrationStatus, KnowledgeItem } from "@/types";

export interface BrainProvider {
  readonly key: string;
  search(query: string): Promise<KnowledgeItem[]>;
  getItem(id: string): Promise<KnowledgeItem | null>;
  listRecent(): Promise<KnowledgeItem[]>;
  getStatus(): IntegrationStatus;
}
