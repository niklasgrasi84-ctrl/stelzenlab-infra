import "server-only";
import type { InfraServer, InfraService } from "@/types";
import { env } from "@/config/environment";
import type { InfrastructureProvider } from "./types";

/**
 * Real infrastructure monitoring connection. Not exercised until
 * INFRASTRUCTURE_API_URL and INFRASTRUCTURE_API_KEY are set. The exact
 * shape of this API is yours to define server-side (a small status
 * endpoint on your own infra is enough) — adjust the two requests below
 * once it exists.
 */
export class InfraApiProvider implements InfrastructureProvider {
  readonly key = "infra-api";

  getStatus() {
    return env.infrastructure.apiUrl && env.infrastructure.apiKey
      ? ("connected" as const)
      : ("not_configured" as const);
  }

  private assertConfigured() {
    if (!env.infrastructure.apiUrl || !env.infrastructure.apiKey) {
      throw new Error("Infrastructure API is not configured. Set INFRASTRUCTURE_API_URL and INFRASTRUCTURE_API_KEY.");
    }
  }

  private async request<T>(path: string): Promise<T> {
    this.assertConfigured();
    const res = await fetch(`${env.infrastructure.apiUrl}${path}`, {
      headers: { Authorization: `Bearer ${env.infrastructure.apiKey}` },
    });
    if (!res.ok) throw new Error(`Infrastructure API request to ${path} failed with status ${res.status}`);
    return res.json();
  }

  getServers(): Promise<InfraServer[]> {
    return this.request<InfraServer[]>("/servers");
  }

  getServices(): Promise<InfraService[]> {
    return this.request<InfraService[]>("/services");
  }
}
