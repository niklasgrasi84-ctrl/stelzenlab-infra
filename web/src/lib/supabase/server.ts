import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { env, hasSupabase } from "@/config/environment";
import type { Database } from "./types";

/**
 * Server-side Supabase client (route handlers, server actions, server
 * components). Uses the anon key + request cookies for RLS-scoped reads;
 * use getSupabaseAdminClient() only in trusted server-only code paths
 * that must bypass RLS.
 *
 * Returns `null` when Supabase isn't configured — every caller must
 * fall back to a mock provider instead of throwing.
 */
export async function getSupabaseServerClient(): Promise<SupabaseClient<Database> | null> {
  if (!hasSupabase || !env.supabase.url || !env.supabase.anonKey) return null;

  const cookieStore = await cookies();

  return createServerClient<Database>(env.supabase.url, env.supabase.anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component without a mutable cookie jar — safe to ignore,
          // session refresh will happen on the next request via middleware.
        }
      },
    },
  });
}

/**
 * Admin client using the service role key. NEVER import this from
 * client code — the `server-only` guard above makes that a build error.
 * Only use for trusted server-side operations that must bypass RLS.
 */
export function getSupabaseAdminClient(): SupabaseClient<Database> | null {
  if (!env.supabase.url || !env.supabase.serviceRoleKey) return null;
  if (env.supabase.url.startsWith("PLACEHOLDER") || env.supabase.serviceRoleKey.startsWith("PLACEHOLDER")) {
    return null;
  }
  return createClient<Database>(env.supabase.url, env.supabase.serviceRoleKey, {
    auth: { persistSession: false },
  });
}
