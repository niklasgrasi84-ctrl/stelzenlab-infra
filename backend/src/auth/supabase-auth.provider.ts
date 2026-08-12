import { randomUUID } from "node:crypto";
import { env } from "../config/env.js";
import { AppError } from "../types/errors.js";
import type { AuthContext, Role } from "../types/auth.js";
import { permissionsForRole } from "../security/rbac.js";
import { getSupabaseClient } from "../integrations/supabase/client.js";
import type { AuthProvider } from "./provider.js";

/**
 * Real Supabase Auth. Not exercised while MOCK_MODE is on. Verifies
 * tokens against Supabase directly (auth.getUser), which is the
 * correct way to validate a Supabase-issued JWT server-side without
 * duplicating its signing-key handling.
 *
 * TODO: once a `profiles` table (id, organization_id, role) exists,
 * look up the real organization + role here instead of the
 * least-privilege VIEWER fallback below. Until then, an authenticated
 * Supabase user with no mapped profile gets read-only access rather
 * than being rejected outright or over-privileged — see
 * docs/security.md "Fail Securely".
 */
export class SupabaseAuthProvider implements AuthProvider {
  readonly key = "supabase" as const;

  async login(email: string, password: string): Promise<{ token: string; context: AuthContext }> {
    if (!env.supabase.url || !env.supabase.anonKey) {
      throw new AppError("INTEGRATION_NOT_CONFIGURED", "Supabase is not configured.");
    }
    const res = await fetch(`${env.supabase.url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: env.supabase.anonKey },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      throw new AppError("UNAUTHORIZED", "Invalid credentials.");
    }
    const data = (await res.json()) as { access_token: string };
    const context = await this.verifyToken(data.access_token);
    if (!context) throw new AppError("UNAUTHORIZED", "Invalid credentials.");
    return { token: data.access_token, context };
  }

  async verifyToken(token: string): Promise<AuthContext | null> {
    const supabase = getSupabaseClient();
    if (!supabase) return null;

    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) return null;

    // TODO(profiles-table): replace this fallback once organization/role
    // lookup exists. Least privilege in the meantime.
    const role: Role = "VIEWER";
    const organizationId = (data.user.user_metadata?.organization_id as string | undefined) ?? "unmapped";

    return {
      user: {
        id: data.user.id,
        organizationId,
        email: data.user.email ?? "",
        name: (data.user.user_metadata?.name as string | undefined) ?? data.user.email ?? "Unknown",
        role,
      },
      organization: { id: organizationId, name: organizationId, slug: organizationId },
      permissions: permissionsForRole(role),
      mode: "supabase",
      sessionId: randomUUID(),
    };
  }
}
