# Stelzen Lab OS — Backend

The central control layer for Stelzen Lab OS. Every external system
(Hermes, Twenty CRM, n8n, Supabase, an infrastructure API) sits behind
this backend — the frontend never talks to any of them directly, and
neither does an AI agent. See [`../web/docs/architecture.md`](../web/docs/architecture.md)
for the frontend's mirror of this principle, and
[`docs/security.md`](docs/security.md) for the full threat model.

This backend runs completely in **Mock Mode** by default — no external
credentials required to develop against it, exercise every endpoint,
or run the test suite.

## Tech stack

- **Fastify** (TypeScript) — chosen over Express for first-party,
  well-maintained plugins that map directly onto this project's
  security requirements: `@fastify/helmet` (headers), `@fastify/cors`
  (allowlist), `@fastify/rate-limit`, and Pino as the built-in
  structured logger with native redaction support.
- **Zod** for all input validation.
- **fast-jwt** for signing/verifying Mock Mode session tokens.
- **Vitest** for tests (`app.inject()` against the real Fastify
  instance — no HTTP server needed to test the full request chain).

## Getting started

```bash
npm install
npm run dev
```

The server starts on `http://localhost:4000` with `MOCK_MODE=true` —
no `.env` file required. Log in as any seeded mock user (see
`src/auth/mock-users.ts`) with any password:

```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"niklas@stelzenlab.com","password":"anything"}'
```

Use the returned `token` as `Authorization: Bearer <token>` for every
other endpoint.

### Environment variables

```bash
cp .env.example .env
```

Every variable in `.env.example` is a `PLACEHOLDER_*` value. See
[`docs/integrations`](../web/docs/integrations.md) in the frontend repo
for what each one does — the backend uses the same variable names.
`MOCK_MODE` defaults to `true`; set it to `false` only once you're
ready to connect real services (and only the ones you've actually
configured take effect — see `config/env.ts`'s `integrationAvailability`).

## Scripts

```bash
npm run dev         # start with hot reload (tsx watch)
npm run build       # compile to dist/
npm run start       # run the compiled build
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm run test        # vitest run
```

## Architecture in one sentence

**Every request runs through the same chain, for real, every time:**
Authentication → Authorization (RBAC, default-deny) → Validation (Zod)
→ Rate limiting → Service → Provider → Audit log. No route skips a
step. See [`docs/security.md`](docs/security.md) for the full
request-chain diagram and rationale, and [`docs/api.md`](docs/api.md)
for every endpoint.

## Project structure

```
src/
  api/            One folder per domain — Fastify route plugins only,
                  no business logic (auth, ai, crm, brain, projects,
                  automations, business, infrastructure, integrations, system)
  services/       Business logic + provider selection, one folder per domain
  integrations/   Raw external API clients (supabase, hermes, twenty, n8n,
                  infrastructure) — only called from services/, never from api/
  auth/           Auth providers (mock, Supabase) + the mock user seed
  security/       rbac.ts, authorize.ts, ssrf-guard.ts, webhook.ts,
                  headers.ts, cors.ts, rate-limit.ts
  middleware/     authenticate.ts, error-handler.ts
  validation/     Zod schemas, one file per domain
  config/         env.ts (the only file that reads process.env directly),
                  integrations.ts
  logging/        logger.ts (Pino + redaction), security-logger.ts
  types/          Domain models, auth, errors, audit, integration status
tests/            Vitest — auth, authorization, validation, rate-limit,
                  providers, AI tools, security
docs/             api.md, security.md, backup-and-recovery.md
```

## Adding a new integration

Copy the shape of an existing domain (e.g. `services/crm/`):

1. `integrations/<provider>/<provider>.client.ts` — raw HTTP calls via
   `security/ssrf-guard.ts`'s `safeFetch` (never the global `fetch`
   directly), with timeouts and output validation.
2. `services/<domain>/types.ts` — the provider interface.
3. `services/<domain>/mock-*.provider.ts` and
   `services/<domain>/<real>.provider.ts` implementing it.
4. `services/<domain>/<domain>.service.ts` — picks mock vs. real based
   on `env.mockMode` and `integrationAvailability.<key>`
   (`config/env.ts`).
5. `api/<domain>/routes.ts` — `authenticate` → `requirePermission(...)`
   → `parse(schema, ...)` → call the service → `recordAudit(...)` for
   anything that changes state.
6. Register the route plugin in `src/app.ts`.
7. Add the integration to `config/integrations.ts` so
   `GET /api/v1/integrations/status` reports it honestly.

If it's a capability Hermes should be able to use, also add an entry
to `services/ai/tool-registry.ts` — see that file's own documentation
for the permission/risk-level/confirmation rules.

## Deployment

```bash
npm run build
npm run start
```

See [`Dockerfile`](Dockerfile) for a container build. Set real
environment variables (never commit them) in your hosting provider's
secret manager, and flip `MOCK_MODE=false` once the integrations
you've configured are ready to go live.
