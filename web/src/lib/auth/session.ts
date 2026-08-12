import "server-only";
import type { AuthSession } from "@/types";
import { hasSupabase } from "@/config/environment";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { currentMockUser, mockOrganization } from "@/mock/users";
import { permissionsForRole } from "./permissions";

/**
 * Single entry point for "who is the current user". Pages and layouts
 * call this instead of touching Supabase directly, so swapping demo
 * auth for real Supabase Auth later is a one-file change.
 *
 * Today: Supabase isn't configured (or no `profiles` table exists yet),
 * so this always resolves to the Demo Mode session. Once Supabase Auth
 * + a `profiles` table (id, organization_id, role) exist, wire the
 * mapping in the block below — the return shape (`AuthSession`) already
 * matches what the rest of the app expects.
 */
export async function getSession(): Promise<AuthSession> {
  if (hasSupabase) {
    const supabase = await getSupabaseServerClient();
    if (supabase) {
      const { data, error } = await supabase.auth.getUser();
      if (!error && data.user) {
        // TODO: once a `profiles` table exists, look up organization + role here
        // instead of falling through to the demo session below.
      }
    }
  }

  return getDemoSession();
}

export function getDemoSession(): AuthSession {
  return {
    user: currentMockUser,
    organization: mockOrganization,
    permissions: permissionsForRole(currentMockUser.role),
    mode: "demo",
  };
}
