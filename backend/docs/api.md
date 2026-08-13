# API Reference

Base URL: `http://localhost:4000` (dev). All endpoints are versioned
under `/api/v1` (section 68 — a future breaking change ships as
`/api/v2`, not a mutation of v1).

## Authentication

Every endpoint except `POST /api/v1/auth/login` and the `system`/`health`
routes requires:

```
Authorization: Bearer <token>
```

Obtain a token via login. In Mock Mode, any of the seeded emails in
`src/auth/mock-users.ts` with **any** password:

```http
POST /api/v1/auth/login
Content-Type: application/json

{ "email": "niklas@stelzenlab.com", "password": "anything" }
```

```json
{
  "token": "...",
  "user": { "id": "user_niklas", "organizationId": "org_stelzen_lab", "email": "niklas@stelzenlab.com", "name": "Niklas", "role": "OWNER" },
  "organization": { "id": "org_stelzen_lab", "name": "Stelzen Lab", "slug": "stelzen-lab" },
  "permissions": ["crm.read", "crm.create", "..."]
}
```

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/v1/auth/login` | Obtain a session token |
| GET | `/api/v1/auth/session` | Current user/org/permissions |
| POST | `/api/v1/auth/logout` | Audit-logs logout (stateless JWT — nothing to revoke server-side in Mock Mode) |

## Response format

Success responses return the resource directly (no envelope). Errors
always look like:

```json
{ "error": { "code": "FORBIDDEN", "message": "Missing required permission: crm.create" } }
```

Never a stack trace, connection string, or internal path — see
`docs/security.md` → "Error handling."

### Error codes

| Code | HTTP status | Meaning |
| --- | --- | --- |
| `UNAUTHORIZED` | 401 | No/invalid/expired token |
| `FORBIDDEN` | 403 | Authenticated, but missing the required permission |
| `VALIDATION_ERROR` | 400 | Request body/query/params failed schema validation |
| `NOT_FOUND` | 404 | Resource doesn't exist, or belongs to another organization |
| `RATE_LIMITED` | 429 | Too many requests in the current window |
| `CONFIRMATION_REQUIRED` | 428 | A MEDIUM+ risk action needs `confirmed: true` |
| `INTEGRATION_NOT_CONFIGURED` | 503 | The real provider isn't configured (and Mock Mode is off) |
| `INTEGRATION_UNAVAILABLE` | 502 | The real provider's request failed (network, timeout, SSRF block) |
| `CRM_ERROR` / `AI_ERROR` / `AUTOMATION_ERROR` / `INFRASTRUCTURE_ERROR` | 502 | The corresponding upstream returned an error/unexpected shape |
| `WEBHOOK_INVALID_SIGNATURE` | 401 | Inbound webhook signature/timestamp check failed |
| `INTERNAL_ERROR` | 500 | Unexpected — full detail is in the server log only |

## Endpoints by domain

All routes below require `Authorization` and the listed permission,
unless marked public.

### CRM (`/api/v1/crm`)

| Method | Path | Permission | Notes |
| --- | --- | --- | --- |
| GET | `/leads` | `crm.read` | |
| GET | `/customers/:id` | `crm.read` | 404 if not found or belongs to another org |
| POST | `/leads` | `crm.create` | Body: `CreateLeadSchema`. Audits `CREATE_LEAD`. |
| PATCH | `/leads/:id` | `crm.update` | Body: `UpdateLeadSchema`. Audits `UPDATE_LEAD`. |

### Company Brain (`/api/v1/brain`)

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/search?q=...` | `brain.read` |
| GET | `/items/:id` | `brain.read` |

### Projects (`/api/v1/projects`)

| Method | Path | Permission | Notes |
| --- | --- | --- | --- |
| GET | `/` | `projects.read` | |
| GET | `/:id` | `projects.read` | |
| POST | `/tasks` | `projects.create` | Body: `{ projectId, title, dueAt? }`. Audits `PROJECT_TASK_CREATED`. |

### Automations (`/api/v1/automations`)

| Method | Path | Permission | Notes |
| --- | --- | --- | --- |
| GET | `/` | `automation.read` | |
| POST | `/trigger` | `automation.trigger` | Body: `{ workflow, confirmed }`. `workflow` must be one of the allowlisted `TriggerableWorkflow` values (section 23) — never an arbitrary ID. Requires `confirmed: true` (428 otherwise). Rate-limited at the stricter AI tier. Audits `AUTOMATION_TRIGGER`. |

### Business (`/api/v1/business`)

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/` | `business.read` |

### Infrastructure (`/api/v1/infrastructure`)

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/servers` | `infrastructure.read` |
| GET | `/services` | `infrastructure.read` |

Read-only on purpose — see `services/infrastructure/types.ts`. No
restart/deploy/exec endpoints exist anywhere in this backend.

### AI (`/api/v1/ai`)

| Method | Path | Permission | Notes |
| --- | --- | --- | --- |
| POST | `/chat` | `ai.use` | Body: `ChatMessageSchema`. Rate-limited at the AI tier. Audits `AI_REQUEST`. |
| GET | `/tools` | `ai.use` | Lists only the tools the caller's role can invoke. |
| POST | `/tools/invoke` | `ai.execute` | Body: `{ tool, args, confirmed }`. The **only** way any tool runs — see "AI tool calling" below. |

There is deliberately no generic `POST /execute` or equivalent
(section 22) — every capability is a named, schema-validated,
permission-scoped entry in `services/ai/tool-registry.ts`.

### Integrations (`/api/v1/integrations`)

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/status` | `integrations.read` |

Returns `CONNECTED` / `NOT_CONFIGURED` / `MOCK` per integration — never
a fake "connected", never a secret.

### System (`/api/v1/system`) — public, no auth

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/health` | Combined status + mode (`mock`/`live`) |
| GET | `/liveness` | Is the process running |
| GET | `/readiness` | Is it ready to serve traffic (always true in Mock Mode) |

### Webhooks (`/api/v1/webhooks`) — signed, not session-authenticated

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/n8n` | Requires `x-webhook-signature` (HMAC-SHA256 hex) and `x-webhook-timestamp` headers. See `docs/security.md` → "Webhook security." |

## AI tool calling

`POST /api/v1/ai/tools/invoke` with:

```json
{ "tool": "crm.createLead", "args": { "name": "...", "company": "...", "value": 500, "currency": "EUR" }, "confirmed": true }
```

Every call runs through `services/ai/tool-router.ts`, in this exact
order, unconditionally:

1. Tool must exist in the registry (unknown name → `VALIDATION_ERROR`).
2. Caller must have the tool's `requiredPermission` (→ `FORBIDDEN` +
   a `PERMISSION_DENIED` security event otherwise).
3. If the tool is MEDIUM+ risk (`requiresConfirmation: true`), the
   request must include `confirmed: true` (→ `CONFIRMATION_REQUIRED`
   otherwise).
4. `args` is validated against the tool's Zod schema.
5. The handler runs — calling the *same* service every human-facing
   route for that domain calls. Hermes has no parallel/privileged path.
6. An `AI_TOOL_EXECUTION` audit event is recorded regardless of
   success or failure.

`GET /api/v1/ai/tools` lists the full name/description/risk/confirmation
metadata for every tool the caller's permissions allow.

## Rate limits

| Scope | Default limit | Window |
| --- | --- | --- |
| Global (everything else) | 100 req | 60s |
| `/api/v1/auth/*` | 10 req | 60s |
| `/api/v1/ai/*`, `/api/v1/automations/trigger`, `/api/v1/webhooks/*` | 20 req | 60s |

Configurable via `RATE_LIMIT_MAX`, `RATE_LIMIT_AUTH_MAX`,
`RATE_LIMIT_AI_MAX`, `RATE_LIMIT_WINDOW_MS`. Exceeding a limit returns
`429 RATE_LIMITED` with `x-ratelimit-*` headers.
