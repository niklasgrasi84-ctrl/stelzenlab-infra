import { mockBusinessMetrics } from "@/mock/business";
import type { BusinessProvider } from "./types";

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class MockBusinessProvider implements BusinessProvider {
  readonly key = "mock";

  getStatus() {
    return "coming_soon" as const;
  }

  async getMetrics() {
    await wait(150);
    return mockBusinessMetrics;
  }
}
