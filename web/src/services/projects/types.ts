import type { Project } from "@/types";

export interface ProjectsProvider {
  readonly key: string;
  getProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | null>;
}
