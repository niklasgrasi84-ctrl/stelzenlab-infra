import { z } from "zod";

const PipelineStage = z.enum(["new", "contacted", "interested", "appointment", "proposal", "customer", "lost"]);

export const CreateLeadSchema = z.object({
  name: z.string().min(1).max(200),
  company: z.string().min(1).max(200),
  email: z.string().email().max(320).optional(),
  phone: z.string().max(40).optional(),
  value: z.number().nonnegative().max(10_000_000),
  currency: z.string().length(3).default("EUR"),
  nextAction: z.string().max(500).optional(),
});
export type CreateLeadInput = z.infer<typeof CreateLeadSchema>;

export const UpdateLeadSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  company: z.string().min(1).max(200).optional(),
  email: z.string().email().max(320).optional(),
  phone: z.string().max(40).optional(),
  stage: PipelineStage.optional(),
  value: z.number().nonnegative().max(10_000_000).optional(),
  nextAction: z.string().max(500).optional(),
});
export type UpdateLeadInput = z.infer<typeof UpdateLeadSchema>;

export const LeadIdParamSchema = z.object({ id: z.string().min(1).max(100) });
