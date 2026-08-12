import { z } from "zod";

export const CreateTaskSchema = z.object({
  projectId: z.string().min(1).max(100),
  title: z.string().min(1).max(300),
  dueAt: z.string().datetime().optional(),
});
export type CreateTaskInput = z.infer<typeof CreateTaskSchema>;

export const ProjectIdParamSchema = z.object({ id: z.string().min(1).max(100) });
