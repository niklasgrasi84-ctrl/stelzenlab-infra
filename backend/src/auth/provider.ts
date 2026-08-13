import type { AuthContext } from "../types/auth.js";

/**
 * Every auth backend (mock today, Supabase Auth once configured)
 * implements this. Nothing outside auth.service.ts ever imports a
 * concrete provider directly.
 */
export interface AuthProvider {
  readonly key: "mock" | "supabase";
  login(email: string, password: string): Promise<{ token: string; context: AuthContext }>;
  verifyToken(token: string): Promise<AuthContext | null>;
}
