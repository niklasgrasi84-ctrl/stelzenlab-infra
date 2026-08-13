import { env, isPlaceholder } from "../config/env.js";
import { AppError } from "../types/errors.js";
import { logger } from "../logging/logger.js";

/**
 * SSRF protection (section 35): integration clients call `safeFetch`
 * instead of the global `fetch`. The allowlist is built once, at boot,
 * from the *configured* integration base URLs — never from anything
 * request-derived. There is no route in this backend that accepts an
 * arbitrary URL and fetches it; this guard is defense in depth for the
 * integration clients themselves.
 */
const allowedHosts = new Set<string>();

function registerAllowedHost(url: string | undefined) {
  if (!url || isPlaceholder(url)) return;
  try {
    allowedHosts.add(new URL(url).host);
  } catch {
    logger.warn({ url }, "invalid integration URL in config — ignored for SSRF allowlist");
  }
}

registerAllowedHost(env.hermes.apiUrl);
registerAllowedHost(env.twentyCrm.apiUrl);
registerAllowedHost(env.n8n.apiUrl);
registerAllowedHost(env.infrastructure.apiUrl);
registerAllowedHost(env.supabase.url);

const PRIVATE_HOST_PATTERNS = [
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^169\.254\./,
  /^0\.0\.0\.0$/,
  /^localhost$/i,
  /^\[?::1\]?$/,
];

function isPrivateHost(hostname: string): boolean {
  return PRIVATE_HOST_PATTERNS.some((p) => p.test(hostname));
}

export function isHostAllowed(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && env.nodeEnv !== "production")) return false;
    if (isPrivateHost(parsed.hostname) && env.nodeEnv === "production") return false;
    return allowedHosts.has(parsed.host);
  } catch {
    return false;
  }
}

/**
 * The only way integration clients (Hermes, Twenty, n8n, Infrastructure)
 * are allowed to make outbound requests. Rejects anything whose host
 * isn't one of the configured integration base URLs.
 */
export async function safeFetch(url: string, init?: RequestInit): Promise<Response> {
  if (!isHostAllowed(url)) {
    logger.error({ url }, "blocked outbound request to non-allowlisted host (SSRF guard)");
    throw new AppError("INTEGRATION_UNAVAILABLE", "Request blocked: target host is not allowlisted.");
  }
  return fetch(url, init);
}
