import { integrationAvailability } from "../../config/env.js";
import { getSupabaseClient } from "../../integrations/supabase/client.js";
import { AppError } from "../../types/errors.js";
import type { KnowledgeItem } from "../../types/domain.js";
import type { BrainProvider } from "./types.js";

/**
 * Real Company Brain backed by Supabase + pgvector. Not exercised
 * until MOCK_MODE=false, Supabase is configured, AND a
 * `knowledge_items` table exists (TODO: pgvector similarity search —
 * this does a plain `ilike` until then).
 */
export class SupabaseBrainProvider implements BrainProvider {
  readonly key = "supabase" as const;

  getStatus() {
    return integrationAvailability.supabase ? ("CONNECTED" as const) : ("NOT_CONFIGURED" as const);
  }

  private client() {
    const supabase = getSupabaseClient();
    if (!supabase) throw new AppError("INTEGRATION_NOT_CONFIGURED", "Supabase is not configured.");
    return supabase;
  }

  async search(organizationId: string, query: string): Promise<KnowledgeItem[]> {
    const { data, error } = await this.client()
      .from("knowledge_items")
      .select("*")
      .eq("organization_id", organizationId)
      .ilike("title", `%${query}%`);
    if (error) throw new AppError("INTERNAL_ERROR", "Company Brain search failed.", error);
    return (data ?? []) as unknown as KnowledgeItem[];
  }

  async getItem(organizationId: string, id: string): Promise<KnowledgeItem | null> {
    const { data, error } = await this.client()
      .from("knowledge_items")
      .select("*")
      .eq("organization_id", organizationId)
      .eq("id", id)
      .maybeSingle();
    if (error) throw new AppError("INTERNAL_ERROR", "Company Brain lookup failed.", error);
    return (data as unknown as KnowledgeItem) ?? null;
  }
}
