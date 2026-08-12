import { env } from "../../config/env.js";
import { safeFetch } from "../../security/ssrf-guard.js";
import { AppError } from "../../types/errors.js";

/**
 * Raw Twenty CRM API client. Nothing above services/crm/ imports this
 * directly. Timeouts + no retries here (section 70) — the caller
 * decides retry policy; this just fails fast and safely.
 */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!env.twentyCrm.apiUrl || !env.twentyCrm.apiKey) {
    throw new AppError("INTEGRATION_NOT_CONFIGURED", "Twenty CRM is not configured.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  let res: Response;
  try {
    res = await safeFetch(`${env.twentyCrm.apiUrl}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${env.twentyCrm.apiKey}`,
        "Content-Type": "application/json",
        ...(init?.headers ?? {}),
      },
      signal: controller.signal,
    });
  } catch (err) {
    throw new AppError("INTEGRATION_UNAVAILABLE", "Twenty CRM request failed.", err);
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    throw new AppError("CRM_ERROR", `Twenty CRM responded with status ${res.status}.`);
  }

  // Output validation (section 27): never trust the upstream shape blindly.
  let body: unknown;
  try {
    body = await res.json();
  } catch (err) {
    throw new AppError("CRM_ERROR", "Twenty CRM returned an unparsable response.", err);
  }
  if (body === null || typeof body !== "object") {
    throw new AppError("CRM_ERROR", "Twenty CRM returned an unexpected response shape.");
  }
  return body as T;
}

export const twentyClient = {
  listPeople: () => request<{ data: unknown[] }>("/people"),
  listCompanies: () => request<{ data: unknown[] }>("/companies"),
  createPerson: (payload: Record<string, unknown>) =>
    request<{ data: unknown }>("/people", { method: "POST", body: JSON.stringify(payload) }),
};
