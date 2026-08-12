# Architecture

## The one rule everything else follows

> **The UI never depends directly on a specific external provider.**

Not:

```
React Component → Twenty CRM API
```

Always:

```
React Component → Service → Provider interface → Twenty / Mock / future provider
```

Concretely, every domain (`ai`, `crm`, `automation`, `infrastructure`,
`brain`, `business`, `projects`) under `src/services/` follows the same
four-file shape:

```
services/<domain>/
  types.ts                 the <Domain>Provider interface
  mock-<domain>.provider.ts   local, network-free implementation
  <real>.provider.ts          real implementation (Twenty, n8n, Hermes, ...)
  <domain>.service.ts         picks a provider based on config, exposes it
```

A page or component imports only `<domain>.service.ts`. It never knows
or cares whether the data came from Twenty CRM or from
`src/mock/leads.ts` — that decision is made once, in the service, based
on whether the relevant environment variables are set
(`hasTwentyCrm`, `hasN8n`, `hasSupabase`, … in `config/environment.ts`).

This is what makes "add real credentials later, no rewrite" true rather
than aspirational: the swap point already exists everywhere.

## Layers

```
┌─────────────────────────────────────────────────────────────┐
│  App Router pages (src/app/**)                               │
│  Server Components — fetch through services, render UI       │
└───────────────────────────┬───────────────────────────────────┘
                             │
┌───────────────────────────▼───────────────────────────────────┐
│  Components (src/components/**)                                │
│  Presentational + a small number of client components          │
│  (chat input, command palette, dropdowns) — never touch a      │
│  provider or a secret directly                                 │
└───────────────────────────┬───────────────────────────────────┘
                             │
┌───────────────────────────▼───────────────────────────────────┐
│  Services (src/services/**)                                    │
│  One per domain. Resolves mock vs. real provider. The only     │
│  layer allowed to decide "are we in demo mode?"                │
└───────────────────────────┬───────────────────────────────────┘
                             │
┌───────────────────────────▼───────────────────────────────────┐
│  Providers                                                      │
│  Mock (src/mock/**) — always available, no network              │
│  Real (Twenty, n8n, Hermes, Infra API, Supabase) — server-only,│
│  reads config/environment.ts, never called unless configured   │
└─────────────────────────────────────────────────────────────────┘
```

## Frontend

- **Next.js App Router**, mostly Server Components. Pages fetch data by
  calling a service directly (`await getCRMProvider().getLeads()`) —
  no client-side data fetching library is needed for the current
  read-only surface.
- Client Components are used only where interaction requires it: the
  Hermes chat, the command palette, dropdown/notification menus, the
  mobile "More" sheet, form inputs with local state. Everything else
  renders on the server.
- Design system: a small set of shadcn/ui-style primitives
  (`src/components/ui/*`) built directly on Radix UI primitives +
  `class-variance-authority`, rather than pulling in the shadcn CLI —
  functionally identical, zero registry dependency.

## API layer

Two kinds of server entry points exist:

- **Server Components calling services directly** — the default for
  all read-only pages (CRM, Brain, Projects, Automations, Business,
  Infrastructure, Settings). No API route needed; Next.js renders on
  the server and streams HTML.
- **Route handlers** (`src/app/api/**`) — used only where a client
  component needs to talk to the server after the initial render. Today
  that's `POST /api/hermes/chat`, which streams Hermes' (mock or real)
  response back to the chat UI. This is also where `HERMES_API_KEY`
  stays safely server-side even though the chat itself is interactive.

## Integrations

`src/config/integrations.ts` is the single catalog of every integration
Stelzen Lab OS knows about — name, category, description, required env
vars, and computed `IntegrationStatus`. Settings → Integrations and
every per-page "not configured" banner read from this one list, so
there's exactly one place that can drift from reality.

Status values, used everywhere and never faked:

| Status | Meaning |
| --- | --- |
| `connected` | Required env vars are set to real (non-placeholder) values |
| `not_configured` | Env vars are unset or still `PLACEHOLDER_*` |
| `disconnected` / `error` | Was configured, last real call failed |
| `coming_soon` | No provider implementation exists yet |

## Authentication

`src/lib/auth/session.ts` exposes one function, `getSession()`, that
every page/layout calls. Today it always resolves to
`getDemoSession()` because no Supabase Auth project (and no `profiles`
table) exists yet. Once both exist, `getSession()` is the only function
that needs to change — it already returns the exact `AuthSession` shape
(`user`, `organization`, `permissions`, `mode`) the rest of the app
expects.

## Database

`src/lib/supabase/{client,server}.ts` provide browser and server
Supabase clients that return `null` when Supabase isn't configured —
every caller is expected to treat `null` as "fall back to mock," never
to throw. `src/lib/supabase/types.ts` holds a placeholder `Database`
type, ready to be replaced by `supabase gen types` output once real
tables exist.

## AI

`src/services/ai/` implements the `AIProvider` interface
(`chat`, `stream`, `getStatus`) with a `MockAIProvider` (canned,
keyword-matched responses, see `src/mock/hermes.ts`) and a
`HermesProvider` stub (real HTTP calls, inactive until
`HERMES_API_URL`/`HERMES_API_KEY` are set).

`src/services/ai/tools.ts` reserves the future tool-router surface —
`searchCRM`, `getCustomer`, `createLead`, `updateLead`,
`searchCompanyBrain`, `getDocument`, `getProject`, `createTask`,
`getAutomationStatus`, `triggerAutomation`, `getInfrastructureStatus`,
`getBusinessMetrics`. None are implemented yet (`implemented: false` in
the registry), but the shape exists so that when Hermes gains real
tool-calling, each tool becomes a thin wrapper around the *same*
`services/*.service.ts` functions every page already uses — Hermes
never gets its own parallel path to CRM/Brain/Automations data.

```
User → Stelzen Lab OS UI → Hermes (chat) → Tool Router (future)
                                              ├── crm.service
                                              ├── brain.service
                                              ├── automation.service
                                              ├── infrastructure.service
                                              ├── projects.service
                                              └── business.service
```

## Permissions

`src/lib/auth/permissions.ts` defines `ROLE_PERMISSIONS`, a
role → permission[] matrix (`owner`, `admin`, `partner`, `employee`,
`viewer` × `crm.read`, `crm.write`, `brain.read`, `brain.write`,
`business.read`, `infrastructure.read`, `infrastructure.manage`,
`ai.use`, `settings.manage`, `team.manage`). `hasPermission()` is the
only function call sites use — see `app/settings/page.tsx` for a real
usage (gating the "Invite teammate" button's disabled reason). Not
every surface enforces this yet, but the matrix is additive: adding a
role or a finer permission never requires touching call sites.

## Why this scales from 2 people to 50

- New integration → new `services/<domain>/` folder or a new provider
  file inside an existing one. Never a change to a page's imports.
- New team member → a new row in `mock/users.ts` today, a new Supabase
  `profiles` row tomorrow — the `User`/`Role`/`Permission` types don't
  change either way.
- New role or permission → one line in `ROLE_PERMISSIONS`.
- Swapping Twenty CRM for a different CRM, or Hermes for a different
  model provider → a new file implementing the existing provider
  interface, wired into one `if` in the `.service.ts` file. Every
  component, page, and the future Hermes tool router are unaffected.
