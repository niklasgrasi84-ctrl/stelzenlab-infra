import { env } from "../../config/env.js";
import { safeFetch } from "../../security/ssrf-guard.js";
import { AppError } from "../../types/errors.js";

/**
 * Read-only by design (see services/infrastructure/types.ts) — no
 * method here accepts a command or triggers a state change.
 */
async function request<T>(path: string): Promise<T> {
  if (!env.infrastructure.apiUrl || !env.infrastructure.apiKey) {
    throw new AppError("INTEGRATION_NOT_CONFIGURED", "Infrastructure API is not configured.");
  }
  const res = await safeFetch(`${env.infrastructure.apiUrl}${path}`, {
    headers: { Authorization: `Bearer ${env.infrastructure.apiKey}` },
  });
  if (!res.ok) throw new AppError("INFRASTRUCTURE_ERROR", `Infrastructure API responded with status ${res.status}.`);
  return (await res.json()) as T;
}

export const infrastructureClient = {
  getServers: <T>() => request<T>("/servers"),
  getServices: <T>() => request<T>("/services"),
};
