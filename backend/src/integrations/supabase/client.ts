import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env, integrationAvailability } from "../../config/env.js";

let anonClient: SupabaseClient | null | undefined;
let adminClient: SupabaseClient | null | undefined;

/** Anon-key client — respects RLS. Use for anything scoped to a specific user/request. */
export function getSupabaseClient(): SupabaseClient | null {
  if (anonClient !== undefined) return anonClient;
  if (!integrationAvailability.supabase || !env.supabase.url || !env.supabase.anonKey) {
    anonClient = null;
    return null;
  }
  anonClient = createClient(env.supabase.url, env.supabase.anonKey, { auth: { persistSession: false } });
  return anonClient;
}

/**
 * Service-role client — BYPASSES Row Level Security. Only ever call
 * this from trusted server-side service code that has already
 * performed its own authorization check (never from a route handler
 * directly, never in response to unauthenticated input).
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  if (adminClient !== undefined) return adminClient;
  if (!env.supabase.url || !env.supabase.serviceRoleKey || isPlaceholder(env.supabase.serviceRoleKey)) {
    adminClient = null;
    return null;
  }
  adminClient = createClient(env.supabase.url, env.supabase.serviceRoleKey, { auth: { persistSession: false } });
  return adminClient;
}

function isPlaceholder(value: string | undefined): boolean {
  return !value || value.trim().toUpperCase().startsWith("PLACEHOLDER");
}
