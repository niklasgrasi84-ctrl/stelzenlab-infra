import { mockProjects } from "@/mock/projects";
import type { ProjectsProvider } from "./types";

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class MockProjectsProvider implements ProjectsProvider {
  readonly key = "mock";

  async getProjects() {
    await wait(150);
    return mockProjects;
  }

  async getProject(id: string) {
    await wait(100);
    return mockProjects.find((p) => p.id === id) ?? null;
  }
}
