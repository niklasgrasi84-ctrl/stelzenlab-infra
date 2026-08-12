/**
 * Placeholder Supabase database schema. Once a real Supabase project is
 * connected, regenerate this with:
 *
 *   npx supabase gen types typescript --project-id <id> > src/lib/supabase/types.ts
 *
 * Keeping an (empty-ish) Database type here — rather than `any` — means
 * the typed client (`SupabaseClient<Database>`) is ready to go the
 * moment real tables exist, with no call-site changes required.
 */
export type Database = {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
};
