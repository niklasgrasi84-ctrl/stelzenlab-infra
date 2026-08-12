import "server-only";
import type { KnowledgeItem } from "@/types";
import { hasSupabase } from "@/config/environment";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { BrainProvider } from "./types";

/**
 * Real Company Brain backed by Supabase + pgvector. Not exercised
 * until Supabase is configured AND a `knowledge_items` table (with a
 * pgvector `embedding` column for semantic search) exists. Until then
 * every method throws clearly rather than silently returning nothing.
 */
export class SupabaseBrainProvider implements BrainProvider {
  readonly key = "supabase";

  getStatus() {
    return hasSupabase ? ("connected" as const) : ("not_configured" as const);
  }

  private async client() {
    const supabase = await getSupabaseServerClient();
    if (!supabase) {
      throw new Error("Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
    }
    return supabase;
  }

  async search(query: string): Promise<KnowledgeItem[]> {
    const supabase = await this.client();
    // TODO: replace with a pgvector similarity search once `knowledge_items` exists.
    const { data, error } = await supabase
      .from("knowledge_items" as never)
      .select("*")
      .ilike("title", `%${query}%`);
    if (error) throw error;
    return (data ?? []) as unknown as KnowledgeItem[];
  }

  async getItem(id: string): Promise<KnowledgeItem | null> {
    const supabase = await this.client();
    const { data, error } = await supabase
      .from("knowledge_items" as never)
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return (data as unknown as KnowledgeItem) ?? null;
  }

  async listRecent(): Promise<KnowledgeItem[]> {
    const supabase = await this.client();
    const { data, error } = await supabase
      .from("knowledge_items" as never)
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(6);
    if (error) throw error;
    return (data ?? []) as unknown as KnowledgeItem[];
  }
}
