import type { App } from "../../types/http.js";
import { authenticate } from "../../middleware/authenticate.js";
import { assertBelongsToCallerOrganization, requirePermission } from "../../security/authorize.js";
import { parse } from "../../validation/validate.js";
import { CreateTaskSchema, ProjectIdParamSchema } from "../../validation/projects.schema.js";
import { getProject, getProjects, createTask } from "../../services/projects/projects.service.js";
import { recordAudit } from "../../services/audit/audit.service.js";
import { AppError } from "../../types/errors.js";

export async function projectsRoutes(app: App) {
  app.addHook("preHandler", authenticate);

  app.get("/", { preHandler: requirePermission("projects.read") }, async (request) => {
    return getProjects(request.auth!.organization.id);
  });

  app.get("/:id", { preHandler: requirePermission("projects.read") }, async (request) => {
    const { id } = parse(ProjectIdParamSchema, request.params);
    const project = await getProject(request.auth!.organization.id, id);
    if (!project) throw new AppError("NOT_FOUND", "Project not found.");
    assertBelongsToCallerOrganization(request, project.organizationId);
    return project;
  });

  app.post("/tasks", { preHandler: requirePermission("projects.create") }, async (request, reply) => {
    const input = parse(CreateTaskSchema, request.body);
    const auth = request.auth!;
    const project = await createTask(auth.organization.id, input.projectId, input.title, input.dueAt);
    await recordAudit({
      organizationId: auth.organization.id,
      userId: auth.user.id,
      action: "PROJECT_TASK_CREATED",
      resourceType: "project_task",
      resourceId: input.projectId,
      success: true,
    });
    return reply.status(201).send(project);
  });
}
