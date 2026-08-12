import type { ZodType } from "zod";
import { AppError } from "../types/errors.js";

/**
 * The one function every route uses to validate external input
 * (section 26). Never pass raw `request.body`/`request.query` to a
 * service or integration client — always through here first.
 */
export function parse<T>(schema: ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new AppError("VALIDATION_ERROR", "Invalid request.", result.error.flatten());
  }
  return result.data;
}
