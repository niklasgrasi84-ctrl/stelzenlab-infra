import "server-only";
import type { Automation } from "@/types";
import { env } from "@/config/environment";
import type { AutomationProvider } from "./types";

/**
 * Real n8n connection via its REST API. Not exercised until
 * N8N_API_URL and N8N_API_KEY are set.
 */
export class N8nAutomationProvider implements AutomationProvider {
  readonly key = "n8n";

  getStatus() {
    return env.n8n.apiUrl && env.n8n.apiKey ? ("connected" as const) : ("not_configured" as const);
  }

  private assertConfigured() {
    if (!env.n8n.apiUrl || !env.n8n.apiKey) {
      throw new Error("n8n is not configured. Set N8N_API_URL and N8N_API_KEY.");
    }
  }

  async getAutomations(): Promise<Automation[]> {
    this.assertConfigured();
    const res = await fetch(`${env.n8n.apiUrl}/workflows`, {
      headers: { "X-N8N-API-KEY": env.n8n.apiKey! },
    });
    if (!res.ok) throw new Error(`n8n request failed with status ${res.status}`);
    // TODO: map n8n's workflow shape onto Automation[] once connected.
    return res.json();
  }

  async triggerAutomation(id: string): Promise<void> {
    this.assertConfigured();
    const res = await fetch(`${env.n8n.apiUrl}/workflows/${id}/activate`, {
      method: "POST",
      headers: { "X-N8N-API-KEY": env.n8n.apiKey! },
    });
    if (!res.ok) throw new Error(`n8n trigger failed with status ${res.status}`);
  }
}
