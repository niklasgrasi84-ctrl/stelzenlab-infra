"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

/**
 * Browser Supabase client. Reads the two NEXT_PUBLIC_* vars directly
 * (safe for the client bundle) rather than through config/environment.ts,
 * which is server-only.
 *
 * Returns `null` when Supabase isn't configured yet — callers must treat
 * that as "fall back to demo/mock data", never throw or crash the UI.
 */
let cached: SupabaseClient<Database> | null | undefined;

export function getSupabaseBrowserClient(): SupabaseClient<Database> | null {
  if (cached !== undefined) return cached;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey || url.startsWith("PLACEHOLDER") || anonKey.startsWith("PLACEHOLDER")) {
    cached = null;
    return null;
  }

  cached = createBrowserClient<Database>(url, anonKey);
  return cached;
}
