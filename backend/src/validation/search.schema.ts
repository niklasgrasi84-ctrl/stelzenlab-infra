import { z } from "zod";

export const SearchSchema = z.object({
  q: z.string().trim().min(1).max(200),
});
export type SearchInput = z.infer<typeof SearchSchema>;
