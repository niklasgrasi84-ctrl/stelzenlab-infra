import { randomUUID } from "node:crypto";
import type { Project } from "../../types/domain.js";
import { AppError } from "../../types/errors.js";

const projectsByOrg = new Map<string, Project[]>();

function seed(organizationId: string): Project[] {
  if (!projectsByOrg.has(organizationId)) {
    projectsByOrg.set(organizationId, [
      {
        id: "proj_handwerker_ai",
        organizationId,
        name: "Handwerker AI",
        description: "AI phone agent that qualifies missed calls for trade businesses.",
        status: "active",
        ownerId: "user_niklas",
        tasks: [{ id: "task_1", title: "Roll out to 5 pilot customers", done: false }],
      },
    ]);
  }
  return projectsByOrg.get(organizationId)!;
}

/** No live source yet — always mock, same swap point as every other domain once one exists. */
export async function getProjects(organizationId: string): Promise<Project[]> {
  return seed(organizationId);
}

export async function getProject(organizationId: string, id: string): Promise<Project | null> {
  return seed(organizationId).find((p) => p.id === id) ?? null;
}

export async function createTask(organizationId: string, projectId: string, title: string, dueAt?: string): Promise<Project> {
  const project = seed(organizationId).find((p) => p.id === projectId);
  if (!project) throw new AppError("NOT_FOUND", "Project not found.");
  project.tasks.push({ id: `task_${randomUUID()}`, title, done: false, dueAt });
  return project;
}
