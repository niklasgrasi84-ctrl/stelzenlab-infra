# Security

This document describes what's actually implemented, not an aspiration.
Every mechanism below runs in the real request chain — see
`src/middleware/error-handler.ts`, `src/security/*`, and
`tests/security.test.ts`, `tests/authorization.test.ts` for the code
and tests that prove it.

## The request chain

```
Request
  → Security headers + CORS (helmet, allowlist)
  → Rate limiting (global + stricter per-route tiers)
  → authenticate (Bearer token → AuthContext, or 401)
  → requirePermission("x.y") (RBAC, default-deny, or 403)
  → Zod validation of body/query/params (or 400)
  → Service → Provider (mock or real, never chosen by the request)
  → Audit log (what happened, who, success/failure)
  → Response (never a stack trace, secret, or internal path)
```

No route skips a step. `middleware/authenticate.ts` and
`security/authorize.ts` are the only two files allowed to grant
access; nothing else checks a token or a permission independently.

## Threat model

| Threat | Impact | Likelihood | Mitigation |
| --- | --- | --- | --- |
| Account takeover (stolen/guessed credentials) | High — full account access | Medium | Strict `/auth/*` rate limit (10/min), `FAILED_LOGIN` security events, tokens expire (`AUTH_TOKEN_TTL_MINUTES`), no password ever logged |
| API key leakage | High — upstream service compromise | Low (keys never leave server) | Secrets read only in `config/env.ts` + server-only integration clients; Pino redaction; never in client bundles (there is no client here) |
| Session theft (stolen bearer token) | High | Low | Short TTL, HTTPS-only in production, `INVALID_TOKEN` security events on failed verification |
| Privilege escalation | High | Low | Default-deny RBAC (`security/rbac.ts`), every route explicitly declares its required permission, tested in `tests/authorization.test.ts` |
| Prompt injection via CRM/document/tool data reaching Hermes | Medium — could try to make the model take unintended actions | Medium (once real Hermes + real data sources are live) | Hermes never gets direct data access — only through `tool-router.ts`, which re-checks permission/confirmation/schema on every call regardless of what the model "decided"; tool outputs are data, not instructions, and no tool can trigger another tool |
| Malicious CRM data / documents (stored XSS-style payloads) | Low (JSON API, no HTML rendering here) | Low | All responses are JSON; the frontend is responsible for safe rendering; validation output-checks upstream shapes before trusting them (section 27) |
| SSRF via a configured integration URL | High — internal network access | Low | `security/ssrf-guard.ts`: outbound requests from integration clients are restricted to a boot-time allowlist built from the *configured* integration URLs only; private/link-local hosts blocked in production |
| Webhook forgery | Medium | Medium | HMAC-SHA256 signature + timestamp freshness check (`security/webhook.ts`), rate-limited receiver |
| n8n / automation abuse | Medium — unwanted external actions (SMS, emails, workflows) | Low | Only allowlisted `TriggerableWorkflow` values can be triggered (never an arbitrary workflow ID), MEDIUM risk → requires `confirmed: true`, audited |
| Infrastructure abuse | Critical if it existed | N/A — not implemented | No restart/deploy/exec capability exists anywhere in this backend (`services/infrastructure/types.ts` is read-only by design) |
| Database exposure | Critical | Low (once Supabase is live) | Service-role key used only in trusted server code (`getSupabaseAdminClient`), RLS is the intended data-access model (see below), organization-scoped queries everywhere |

## Authentication

`src/auth/` implements the `AuthProvider` interface with two
implementations:

- **MockAuthProvider** (active whenever `MOCK_MODE=true`, the
  default): accepts any password for a seeded demo user and issues a
  locally-signed JWT (`fast-jwt`, HMAC). This is explicitly **not** a
  real password check — it exists so the entire chain below it (RBAC,
  audit, every route) can be built and tested without Supabase.
- **SupabaseAuthProvider**: verifies tokens against Supabase directly
  (`auth.getUser`), which validates the JWT without this backend
  needing to handle Supabase's signing keys. Until a `profiles` table
  exists to map a Supabase user to an organization/role, authenticated
  Supabase users get a `VIEWER` fallback (least privilege — see "Fail
  securely" below), never rejected outright or over-privileged.

`auth/auth.service.ts` picks between them: `MOCK_MODE=false` +
Supabase configured → real; otherwise mock, with a startup warning if
`MOCK_MODE=false` but Supabase isn't configured.

## Authorization / RBAC

`security/rbac.ts` defines `ROLE_PERMISSIONS`: a `Role → Permission[]`
matrix (`OWNER`, `ADMIN`, `PARTNER`, `EMPLOYEE`, `VIEWER` ×
`crm.read`/`crm.create`/.../`settings.manage`, section 11's full list).
`hasPermission()` is the only function allowed to consult it.

**Default deny**: `requirePermission(permission)` (a Fastify
preHandler factory) throws `FORBIDDEN` unless the permission is
explicitly present in the caller's resolved list — there is no
fallback "allow" path. Verified in `tests/authorization.test.ts`
(owner/employee/viewer across CRM, automations, AI, infrastructure).

**Resource-level authorization** (section 14): a permission proves
"this role may read CRM records in general." Every provider additionally
scopes its queries by `organizationId` (never returns another org's
data structurally), and the `:id`-based GET routes call
`assertBelongsToCallerOrganization()` as defense in depth on top of
that — a cross-org access attempt gets the same `404 NOT_FOUND` as a
genuinely missing resource, so existence in another org is never
confirmed to the caller.

## Row Level Security (Supabase)

Not yet exercised (Mock Mode has no database), but the intended model
once Supabase is connected: every tenant-owned table carries
`organization_id`, and RLS policies scope every query to
`auth.jwt()`'s organization claim — so even a query that forgot an
explicit `WHERE organization_id = ...` still can't cross tenants. The
service-role client (`getSupabaseAdminClient`) bypasses RLS and is
restricted to trusted server code paths that have already performed
their own authorization check (never called from a route handler
directly).

## Secrets

- Read **only** in `config/env.ts` (via `process.env`), which is the
  single source every other module imports from — nothing else touches
  `process.env` directly.
- Never logged: `logging/logger.ts` configures Pino `redact` paths for
  `authorization`, `cookie`, `apiKey`, `token`, `secret`,
  `serviceRoleKey`, etc.; `logging/redact.ts` provides the same
  scrubbing for anything stored outside Pino (audit/security event
  metadata).
- Never returned to a client: `GET /api/v1/integrations/status`
  returns status + a non-secret public URL only.
- The Supabase **service role key** is never used in a request-scoped
  context — only in trusted service code, and only once explicitly
  needed (see `integrations/supabase/client.ts`).
- `.env` is gitignored; `.env.example` ships only `PLACEHOLDER_*`
  values.

## API security

- **CORS**: closed allowlist (`ALLOWED_ORIGINS`), never `*`
  (`security/cors.ts`).
- **Security headers**: `@fastify/helmet` with a `default-src 'none'`
  CSP (this is a JSON API — nothing should ever render as a page),
  HSTS, `X-Frame-Options: DENY`, `no-referrer` (`security/headers.ts`).
- **CSRF**: not applicable — this API is Bearer-token authenticated,
  not cookie-session authenticated, so there's no ambient credential a
  cross-site request could ride on. If cookie-based auth is ever added,
  a CSRF token strategy must be added alongside it.
- **XSS**: this is a JSON API; nothing here renders HTML. The frontend
  is responsible for safely rendering any AI/CRM/document content it
  displays (never `dangerouslySetInnerHTML`-style raw injection).
- **SQL injection**: no raw SQL anywhere — Supabase's client library
  (parameterized) or mock in-memory stores only.
- **SSRF**: `security/ssrf-guard.ts` — see the threat model above.
- **Rate limiting**: see `docs/api.md` → "Rate limits."
- **Input validation**: every route validates via `validation/parse()`
  (Zod) before touching a service — see `docs/api.md` for the schemas.
- **Output validation**: integration clients (`integrations/*/*.client.ts`)
  check the upstream response is JSON and shaped like an object before
  trusting it; never assume an external API's response is safe.

## AI / Hermes security

- Hermes never gets a database connection, a service-role key, or
  direct provider access — only `services/ai/ai.service.ts` (chat) and
  `services/ai/tool-router.ts` (actions).
- **No generic execute endpoint** (section 22): there is no
  `POST /execute` accepting a command, SQL, or workflow ID. Every
  capability is a named entry in `services/ai/tool-registry.ts` with
  an explicit permission, Zod input schema, and risk level.
- **Critical actions require confirmation**: any tool with
  `requiresConfirmation: true` (MEDIUM risk and up) is refused with
  `428 CONFIRMATION_REQUIRED` unless the caller passes
  `confirmed: true` — matching the "AI proposes → user confirms →
  permission check → execute → audit" flow (section 57).
- **Least privilege + least data** (section 56): a tool handler only
  ever fetches what it needs for that call (e.g. `crm.getCustomer`
  fetches one customer, not the whole CRM); nothing hands Hermes a bulk
  data dump "just in case."
- **Prompt injection**: system instructions, user input, and tool
  output are conceptually distinct — tool results are treated as data
  returned to the model, never as new instructions the router acts on.
  The router's permission/schema/confirmation checks apply to what the
  *route* was asked to do, not to anything a document or CRM record
  might "say."
- **No HIGH/CRITICAL tools exist yet** — `deleteCustomer`,
  `restartServer`, and similar destructive actions are intentionally
  absent from the registry, not merely gated. When they're added, they
  follow the exact same pattern (permission + schema + confirmation +
  audit) with `riskLevel: "HIGH"` or `"CRITICAL"`.

## Infrastructure security

`services/infrastructure/` is read-only by interface design — `getServers()`
and `getServices()` only. No restart/deploy/exec method exists to call,
so there's nothing for a compromised token or a misbehaving AI tool to
invoke. When infrastructure actions are eventually needed, section
24/25's requirements apply: separately permission-gated
(`infrastructure.manage`), separately audited, confirmation-required,
and never reachable directly by an AI agent (only through a Tool →
Permission Check → Service chain, never `Hermes → SSH`).

## Logging

Three separate streams (never mixed):

- **Application logs** — Fastify/Pino request logs (`stream` unset).
- **Audit logs** (`services/audit/audit.service.ts`, `stream: "audit"`)
  — business record of "who did what": `LOGIN`, `LOGOUT`,
  `CREATE_LEAD`, `UPDATE_LEAD`, `AI_REQUEST`, `AI_TOOL_EXECUTION`,
  `AUTOMATION_TRIGGER`, `INTEGRATION_ACCESS`, `PERMISSION_CHANGE`, etc.
  (`types/audit.ts`). In-memory ring buffer today; the same function
  also writes to a Supabase `audit_logs` table once configured, without
  blocking the request on that write.
- **Security logs** (`logging/security-logger.ts`, `stream: "security"`)
  — signals for monitoring/alerting: `FAILED_LOGIN`,
  `RATE_LIMIT_TRIGGERED`, `UNAUTHORIZED_ACCESS`, `INVALID_TOKEN`,
  `SUSPICIOUS_REQUEST`, `PERMISSION_DENIED`.

All three go through the same redaction (`logging/redact.ts` +
Pino's `redact` config) — no path to a log line that still contains a
raw secret.

## Error handling

`middleware/error-handler.ts` is the only place a response body is
constructed for an error. `AppError` instances map to their declared
`{ code, message }`; anything else (a genuine bug) becomes a generic
`500 INTERNAL_ERROR` with full detail server-side only. No stack trace,
DB connection string, API key, or file path ever reaches a client —
verified in `tests/security.test.ts`'s unauthorized-access cases and
throughout `tests/validation.test.ts`.

## Fail securely

Where a choice exists between "reject" and "under-privilege," this
backend under-privileges rather than either over-granting or hard
failing in a way that blocks legitimate recovery:

- An authenticated Supabase user with no mapped profile → `VIEWER`
  (read-only), not `OWNER` and not a hard 401.
- A resource in another organization → `404 NOT_FOUND` (same as
  genuinely missing), not a `403` that confirms it exists elsewhere.
- An unconfigured integration → `503 INTEGRATION_NOT_CONFIGURED`, never
  a fake "connected" status or a silent empty-success response.

## Incident response (starting points)

| Scenario | First steps |
| --- | --- |
| Compromised user account | Rotate `AUTH_SECRET` (invalidates all Mock Mode tokens immediately) or revoke the Supabase session; check `audit_logs`/security log for the account's recent `AI_TOOL_EXECUTION`/`CREATE_LEAD`/etc. activity |
| Compromised integration API key | Rotate the key at the provider, update the env var, redeploy — the affected provider immediately starts failing closed (`INTEGRATION_UNAVAILABLE`) until the new key is in place, not open |
| Suspicious AI/tool behavior | Check `AI_TOOL_EXECUTION` audit entries for the session (includes tool name, risk level, and args); MEDIUM+ actions already required explicit confirmation, so a full audit trail of who confirmed what exists |
| Unauthorized infrastructure action | Not currently possible through this backend — no mutating infrastructure endpoint exists. If one triggers this at the infra layer directly, it's outside this backend's control surface. |
| Database exposure suspected | Rotate `SUPABASE_SERVICE_ROLE_KEY` immediately (the anon key alone can't bypass RLS); audit which server code paths use `getSupabaseAdminClient()` |
| Webhook compromise | Rotate `WEBHOOK_SECRET`; the timestamp freshness check already limits replay of any captured request to a 5-minute window |

## Backup & recovery

See [`backup-and-recovery.md`](backup-and-recovery.md).
