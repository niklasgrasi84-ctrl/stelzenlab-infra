import { mockKnowledgeItems } from "@/mock/knowledge";
import type { BrainProvider } from "./types";

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class MockBrainProvider implements BrainProvider {
  readonly key = "mock";

  getStatus() {
    return "coming_soon" as const;
  }

  async search(query: string) {
    await wait(150);
    const q = query.trim().toLowerCase();
    if (!q) return mockKnowledgeItems;
    return mockKnowledgeItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.summary?.toLowerCase().includes(q) ||
        item.category.replace(/_/g, " ").includes(q)
    );
  }

  async getItem(id: string) {
    await wait(100);
    return mockKnowledgeItems.find((item) => item.id === id) ?? null;
  }

  async listRecent() {
    await wait(100);
    return [...mockKnowledgeItems].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6);
  }
}
