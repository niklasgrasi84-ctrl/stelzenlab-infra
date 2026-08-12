# Stelzen Lab OS

**One place for the company.**

The internal operating system for Stelzen Lab — Hermes (AI), CRM, Company
Brain, Projects, Automations, Business, and Infrastructure, unified behind
a single, calm interface.

This is a real, working application today, running entirely on mock/demo
data. No external system is required to run it. Every integration
(Hermes, Twenty CRM, n8n, Supabase, an infrastructure API) is wired up
through a provider architecture that's ready for real credentials —
connecting one is a matter of setting environment variables, never a
rewrite. See [`docs/architecture.md`](docs/architecture.md) and
[`docs/integrations.md`](docs/integrations.md) for the full picture.

## Tech stack

- [Next.js](https://nextjs.org) (App Router) + React + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com) with a small set of
  shadcn/ui-style primitives (built on [Radix UI](https://radix-ui.com))
- [Lucide](https://lucide.dev) icons
- [Supabase](https://supabase.com)-ready data layer (works with zero
  Supabase config — see Demo Mode below)
- PWA-ready (installable, offline-safe service worker, app manifest)

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No environment
variables are required — the app starts in **Demo Mode** automatically
(see below) with realistic mock data across every section.

### Environment variables

Copy `.env.example` to `.env.local` and fill in real values only for the
integrations you're ready to connect:

```bash
cp .env.example .env.local
```

Every variable in `.env.example` is a `PLACEHOLDER_*` value — the app
never assumes a real service exists behind it. See
[`docs/integrations.md`](docs/integrations.md) for what each variable
does and how to connect the real service.

### Regenerating the app icon set

The PWA icon set (`public/icons/*`) is generated from a single branded
SVG source, not hand-drawn. To regenerate it after a brand color change:

```bash
npm run icons
```

## Demo Mode

**Nothing in this app pretends to be connected when it isn't.** If an
integration's environment variables are unset (or still `PLACEHOLDER_*`),
the corresponding service resolves to a mock provider and every screen
that depends on it shows an honest status:

- `Connected` — real credentials configured, real provider is live
- `Not configured` — the integration exists but no credentials are set
- `Disconnected` / `Error` — was configured, but the last call failed
- `Coming soon` — not built yet (e.g. Notion, Google Drive)

Data shown from a mock provider is always marked with a `Demo` badge.
There is no scenario in which the UI shows fabricated "live" data.

## Development

```bash
npm run dev       # start the dev server (Turbopack)
npm run build     # production build
npm run start     # run the production build
npm run lint      # ESLint
npx tsc --noEmit  # type-check only
```

## Production

```bash
npm run build
npm run start
```

Deploy anywhere that runs Node.js (self-hosted, Docker, Vercel, etc.).
For a self-hosted deployment, keep `sharp` installed (already a
dependency) so Next's image optimization works without a separate
image service.

## Project structure

```
src/
  app/                    Routes (App Router) — one folder per section
  components/
    ui/                   Design-system primitives (Button, Card, Badge, ...)
    layout/                App shell, topbar, PWA registration
    navigation/            Sidebar, mobile tab bar, nav link
    command/                Cmd/Ctrl+K command palette
    dashboard/ ai/ crm/     Feature-specific UI, one folder per section
    brain/ projects/ automations/ business/ infrastructure/
    settings/ integrations/ notifications/
  config/                  branding.ts, navigation.ts, environment.ts, integrations.ts
  services/                One folder per domain (ai, crm, automation,
                           infrastructure, business, brain, projects,
                           notifications, search) — each exposes a
                           provider interface, a mock implementation,
                           and (where relevant) a real-provider stub
  lib/
    supabase/               Browser + server Supabase clients (null-safe
                           when not configured)
    auth/                  Demo auth + role/permission matrix
    utils.ts, format.ts
  mock/                    All mock/demo data, clearly labeled as such
  types/                   Domain models (User, Lead, Project, Automation, ...)
```

## Architecture in one sentence

**The UI never talks to an external provider directly.** Every
component goes through a service (`services/*.service.ts`), which
resolves to either a mock provider or a real provider based on whether
that integration is configured — see
[`docs/architecture.md`](docs/architecture.md) for the full diagram and
rationale.

## Adding a new integration

1. Add its variables to `.env.example` (as `PLACEHOLDER_*`) and to
   `src/config/environment.ts`.
2. Register it in `src/config/integrations.ts` so it shows up in
   Settings → Integrations with the right status and required env vars.
3. If it's a new domain, create `src/services/<domain>/` with a
   `types.ts` (the provider interface), a `mock-*.provider.ts`, a real
   `*.provider.ts`, and a `<domain>.service.ts` that picks between them
   based on `hasXyz` from `config/environment.ts` — copy the shape of
   an existing one (e.g. `services/crm/`).
4. UI components only ever import the `.service.ts`, never a concrete
   provider.

Full walkthroughs per integration (Supabase, Twenty CRM, Hermes, n8n,
Infrastructure API) are in [`docs/integrations.md`](docs/integrations.md).

## Authentication

`src/lib/auth/session.ts` is the single entry point for "who is the
current user." Today it always resolves to a demo session (`lib/auth/session.ts`'s
`getDemoSession()`), because no Supabase Auth project — and no
`profiles` table — exists yet. Once both exist, wire the mapping in
`getSession()`; every page already reads `AuthSession` through this one
function, so no call sites change.

Roles (`owner`, `admin`, `partner`, `employee`, `viewer`) and their
permissions live in `src/lib/auth/permissions.ts`, designed to scale
from 2 founders to a full team without restructuring.

## Security

- Secrets (API keys, the Supabase service role key) are only ever read
  in server-only modules (guarded by the `server-only` package) —
  never sent to the client.
- `NEXT_PUBLIC_*` variables are the only ones safe for the browser, and
  are read directly where needed rather than through the server-only
  config module.
- Every real-provider implementation lives behind a service, so a
  leaked component can't accidentally reach a raw API key.

## Deployment

Any Node.js host works. Typical flow:

```bash
npm run build
npm run start -- -p 3000
```

Set the environment variables for whichever integrations are ready in
your hosting provider's environment/secret manager — never commit
`.env.local`.
