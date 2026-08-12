import { z } from "zod";

export const ChatMessageSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant", "system"]),
        content: z.string().min(1).max(8000),
      })
    )
    .min(1)
    .max(50),
});
export type ChatMessageInput = z.infer<typeof ChatMessageSchema>;

/** Generic envelope for AI tool invocation requests (see services/ai/tool-registry.ts). */
export const ToolCallSchema = z.object({
  tool: z.string().min(1).max(100),
  args: z.record(z.string(), z.unknown()).default({}),
  /** Required for tools flagged requiresConfirmation — see section 21/57. */
  confirmed: z.boolean().optional().default(false),
});
export type ToolCallInput = z.infer<typeof ToolCallSchema>;
