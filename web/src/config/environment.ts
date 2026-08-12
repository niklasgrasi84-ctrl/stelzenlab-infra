import "server-only";

/**
 * Single source of truth for every external configuration value.
 *
 * This module is server-only by design (see the `server-only` import
 * above — importing it from a client component fails the build). Pages
 * and services read integration *status* through `config/integrations.ts`,
 * never raw secrets directly. The only exception is the small set of
 * NEXT_PUBLIC_* values, which are safe for the client because Next.js
 * inlines them into the bundle anyway — those are read directly where
 * needed (e.g. `lib/supabase/client.ts`) rather than through here.
 */

function raw(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value : undefined;
}

/** True when a value is unset or still a PLACEHOLDER_* stand-in. */
export function isPlaceholder(value: string | undefined): boolean {
  if (!value) return true;
  return value.trim().toUpperCase().startsWith("PLACEHOLDER");
}

/** True when every named env var is set to a real (non-placeholder) value. */
export function isConfigured(...values: Array<string | undefined>): boolean {
  return values.length > 0 && values.every((v) => !isPlaceholder(v));
}

export const env = {
  app: {
    url: raw("NEXT_PUBLIC_APP_URL"),
  },
  supabase: {
    url: raw("NEXT_PUBLIC_SUPABASE_URL"),
    anonKey: raw("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    serviceRoleKey: raw("SUPABASE_SERVICE_ROLE_KEY"),
  },
  hermes: {
    url: raw("HERMES_URL"),
    apiUrl: raw("HERMES_API_URL"),
    apiKey: raw("HERMES_API_KEY"),
  },
  twentyCrm: {
    url: raw("TWENTY_CRM_URL"),
    apiUrl: raw("TWENTY_CRM_API_URL"),
    apiKey: raw("TWENTY_CRM_API_KEY"),
  },
  n8n: {
    url: raw("N8N_URL"),
    apiUrl: raw("N8N_API_URL"),
    apiKey: raw("N8N_API_KEY"),
  },
  companyBrain: {
    url: raw("COMPANY_BRAIN_URL"),
    apiKey: raw("COMPANY_BRAIN_API_KEY"),
  },
  infrastructure: {
    apiUrl: raw("INFRASTRUCTURE_API_URL"),
    apiKey: raw("INFRASTRUCTURE_API_KEY"),
  },
  future: {
    googleCalendarUrl: raw("GOOGLE_CALENDAR_URL"),
    googleDriveUrl: raw("GOOGLE_DRIVE_URL"),
    notionUrl: raw("NOTION_URL"),
    notionApiKey: raw("NOTION_API_KEY"),
    githubUrl: raw("GITHUB_URL"),
    githubToken: raw("GITHUB_TOKEN"),
  },
} as const;

export const hasSupabase = isConfigured(env.supabase.url, env.supabase.anonKey);
export const hasHermes = isConfigured(env.hermes.apiUrl, env.hermes.apiKey);
export const hasTwentyCrm = isConfigured(env.twentyCrm.apiUrl, env.twentyCrm.apiKey);
export const hasN8n = isConfigured(env.n8n.apiUrl, env.n8n.apiKey);
export const hasCompanyBrain = isConfigured(env.companyBrain.url);
export const hasInfrastructureApi = isConfigured(env.infrastructure.apiUrl);
