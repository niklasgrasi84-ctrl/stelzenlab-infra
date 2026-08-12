import { z } from "zod";

// Load a local .env file if present (never required — the app must boot
// without one, see MOCK_MODE). Silently ignored when absent.
try {
  process.loadEnvFile();
} catch {
  // no .env file — expected in most environments (CI, containers, mock mode)
}

function isPlaceholder(value: string | undefined): boolean {
  if (!value) return true;
  return value.trim().toUpperCase().startsWith("PLACEHOLDER");
}

/** Parses "true"/"1" as true and "false"/"0" as false; unset falls back to `defaultValue`. */
const boolFromString = (defaultValue: boolean) =>
  z
    .string()
    .optional()
    .transform((v) => {
      if (v === undefined || v === "") return defaultValue;
      return v === "true" || v === "1";
    });

const numFromString = (fallback: number) =>
  z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : fallback))
    .pipe(z.number().finite());

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: numFromString(4000),
  APP_URL: z.string().optional(),

  // Secure/simple by default: with no config at all, the backend runs fully mocked.
  MOCK_MODE: boolFromString(true),

  ALLOWED_ORIGINS: z.string().optional().default("http://localhost:3000"),

  AUTH_SECRET: z.string().optional(),
  AUTH_TOKEN_TTL_MINUTES: numFromString(60),

  WEBHOOK_SECRET: z.string().optional(),

  RATE_LIMIT_ENABLED: boolFromString(true),
  RATE_LIMIT_MAX: numFromString(100),
  RATE_LIMIT_WINDOW_MS: numFromString(60_000),
  RATE_LIMIT_AUTH_MAX: numFromString(10),
  RATE_LIMIT_AI_MAX: numFromString(20),

  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),

  SUPABASE_URL: z.string().optional(),
  SUPABASE_ANON_KEY: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),

  HERMES_URL: z.string().optional(),
  HERMES_API_URL: z.string().optional(),
  HERMES_API_KEY: z.string().optional(),

  TWENTY_CRM_URL: z.string().optional(),
  TWENTY_CRM_API_URL: z.string().optional(),
  TWENTY_CRM_API_KEY: z.string().optional(),

  N8N_URL: z.string().optional(),
  N8N_API_URL: z.string().optional(),
  N8N_API_KEY: z.string().optional(),

  INFRASTRUCTURE_API_URL: z.string().optional(),
  INFRASTRUCTURE_API_KEY: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  // Config errors are a boot-time failure, not a request-time one — fine to
  // print full detail here since nothing client-facing has started yet.
  console.error("Invalid environment configuration:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const raw = parsed.data;

/**
 * Central, typed, validated configuration. Every other module reads
 * config through here — nothing reads `process.env` directly outside
 * this file.
 */
export const env = {
  nodeEnv: raw.NODE_ENV,
  isProduction: raw.NODE_ENV === "production",
  port: raw.PORT,
  appUrl: raw.APP_URL,

  mockMode: raw.MOCK_MODE,

  allowedOrigins: raw.ALLOWED_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean),

  auth: {
    secret: raw.AUTH_SECRET,
    tokenTtlMinutes: raw.AUTH_TOKEN_TTL_MINUTES,
  },

  webhookSecret: raw.WEBHOOK_SECRET,

  rateLimit: {
    enabled: raw.RATE_LIMIT_ENABLED,
    max: raw.RATE_LIMIT_MAX,
    windowMs: raw.RATE_LIMIT_WINDOW_MS,
    authMax: raw.RATE_LIMIT_AUTH_MAX,
    aiMax: raw.RATE_LIMIT_AI_MAX,
  },

  logLevel: raw.LOG_LEVEL,

  supabase: {
    url: raw.SUPABASE_URL,
    anonKey: raw.SUPABASE_ANON_KEY,
    serviceRoleKey: raw.SUPABASE_SERVICE_ROLE_KEY,
  },
  hermes: {
    url: raw.HERMES_URL,
    apiUrl: raw.HERMES_API_URL,
    apiKey: raw.HERMES_API_KEY,
  },
  twentyCrm: {
    url: raw.TWENTY_CRM_URL,
    apiUrl: raw.TWENTY_CRM_API_URL,
    apiKey: raw.TWENTY_CRM_API_KEY,
  },
  n8n: {
    url: raw.N8N_URL,
    apiUrl: raw.N8N_API_URL,
    apiKey: raw.N8N_API_KEY,
  },
  infrastructure: {
    apiUrl: raw.INFRASTRUCTURE_API_URL,
    apiKey: raw.INFRASTRUCTURE_API_KEY,
  },
} as const;

function isConfigured(...values: Array<string | undefined>): boolean {
  return values.length > 0 && values.every((v) => !isPlaceholder(v));
}

/**
 * Whether each integration has real (non-placeholder) credentials.
 * MOCK_MODE=true forces every provider to mock regardless of these —
 * see the individual domain service files for the actual provider selection.
 */
export const integrationAvailability = {
  supabase: isConfigured(env.supabase.url, env.supabase.anonKey),
  hermes: isConfigured(env.hermes.apiUrl, env.hermes.apiKey),
  twentyCrm: isConfigured(env.twentyCrm.apiUrl, env.twentyCrm.apiKey),
  n8n: isConfigured(env.n8n.apiUrl, env.n8n.apiKey),
  infrastructure: isConfigured(env.infrastructure.apiUrl, env.infrastructure.apiKey),
};

export { isPlaceholder };
