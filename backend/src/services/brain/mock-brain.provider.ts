import type { KnowledgeItem } from "../../types/domain.js";
import type { BrainProvider } from "./types.js";

function seed(organizationId: string): KnowledgeItem[] {
  const now = new Date().toISOString();
  return [
    { id: "kb_sales_process", organizationId, title: "Sales Process", category: "sops", summary: "How leads move from first contact to signed customer.", updatedAt: now },
    { id: "kb_server_architecture", organizationId, title: "Server Architecture", category: "technical_documentation", summary: "Production, development, and AI server overview.", updatedAt: now },
  ];
}

export class MockBrainProvider implements BrainProvider {
  readonly key = "mock" as const;

  getStatus() {
    return "MOCK" as const;
  }

  async search(organizationId: string, query: string): Promise<KnowledgeItem[]> {
    const q = query.toLowerCase();
    return seed(organizationId).filter((i) => i.title.toLowerCase().includes(q) || i.summary?.toLowerCase().includes(q));
  }

  async getItem(organizationId: string, id: string): Promise<KnowledgeItem | null> {
    return seed(organizationId).find((i) => i.id === id) ?? null;
  }
}
