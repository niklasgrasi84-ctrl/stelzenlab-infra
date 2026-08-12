const SENSITIVE_KEY_PATTERN =
  /password|secret|token|apikey|api_key|authorization|servicerolekey|service_role_key|cookie/i;

/**
 * Deep-clones a plain object, replacing any key that looks
 * secret-shaped with "[REDACTED]". Used before persisting audit/security
 * metadata anywhere (in-memory store, future DB row, error detail) —
 * belt-and-suspenders alongside Pino's own redact config in logger.ts,
 * since audit events may be stored outside of Pino entirely.
 */
export function redactSensitive<T>(value: T, depth = 0): T {
  if (depth > 6 || value === null || typeof value !== "object") return value;

  if (Array.isArray(value)) {
    return value.map((v) => redactSensitive(v, depth + 1)) as unknown as T;
  }

  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      result[key] = "[REDACTED]";
    } else if (val && typeof val === "object") {
      result[key] = redactSensitive(val, depth + 1);
    } else {
      result[key] = val;
    }
  }
  return result as T;
}
