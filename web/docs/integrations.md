# Connecting integrations

Stelzen Lab OS runs fully on mock data with zero configuration. This
document explains what to set, per integration, when the real service
is ready — never before. Nothing here asks you to invent credentials;
every value below is something you obtain from the real service itself.

General rule: copy `.env.example` to `.env.local`, replace only the
`PLACEHOLDER_*` values you're ready to use, restart the dev server (or
redeploy). The corresponding row in **Settings → Integrations** flips
from `Not configured` to `Connected` automatically — no code changes.

---

## Supabase

Powers the database, auth, storage, and (eventually) the Company
Brain's vector store.

1. Create a project at [supabase.com](https://supabase.com).
2. From **Project Settings → API**, copy:
   - `NEXT_PUBLIC_SUPABASE_URL` — the Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — the `anon` public key
   - `SUPABASE_SERVICE_ROLE_KEY` — the `service_role` key (server-only,
     never exposed to the client — used only in trusted server code via
     `getSupabaseAdminClient()` in `src/lib/supabase/server.ts`)
3. Set all three in `.env.local`.
4. Once you create real tables (starting with a `profiles` table for
   auth — see `src/lib/auth/session.ts` — and a `knowledge_items` table
   with a `pgvector` column for Company Brain — see
   `src/services/brain/supabase-brain.provider.ts`), regenerate types:

   ```bash
   npx supabase gen types typescript --project-id <id> > src/lib/supabase/types.ts
   ```

No code elsewhere needs to change — `src/config/environment.ts` detects
the new variables and every service that depends on Supabase
(`brain.service.ts`, `lib/auth/session.ts`) switches over automatically.

## Twenty CRM

Powers the CRM section (pipeline, leads, customers).

1. Deploy or get access to a [Twenty CRM](https://twenty.com) instance.
2. Generate an API key from Twenty's **Settings → API & Webhooks**.
3. Set in `.env.local`:
   - `TWENTY_CRM_URL` — the app's URL (for links/reference)
   - `TWENTY_CRM_API_URL` — the REST API base URL
   - `TWENTY_CRM_API_KEY` — the API key

`src/services/crm/twenty.provider.ts` assumes Twenty's core REST API
shape (`/people`, `/companies`, `/opportunities`, `/tasks` with Bearer
auth). If your instance's API differs, that's the only file to adjust —
the mapping from Twenty's contacts/companies onto this app's
Lead/Customer/Deal model lives entirely there.

## Hermes

Powers the AI chat experience and (eventually) the tool-calling
orchestration layer described in `src/services/ai/tools.ts`.

1. Deploy Hermes and expose a chat API endpoint.
2. Set in `.env.local`:
   - `HERMES_URL` — the human-facing Hermes URL (for reference/links)
   - `HERMES_API_URL` — the API base URL
   - `HERMES_API_KEY` — the API key

`src/services/ai/hermes-provider.ts` currently assumes `POST
{HERMES_API_URL}/chat` for a single response and `POST
{HERMES_API_URL}/chat/stream` for a streamed one, both with Bearer
auth. Adjust the two `fetch` calls in that file to match Hermes' actual
contract once it's finalized — nothing else in the app needs to change,
since the chat UI and the `/api/hermes/chat` route only ever talk to
`getAIProvider()` from `services/ai/ai.service.ts`.

## n8n

Powers the Automations section.

1. Get your n8n instance's URL and generate an API key
   (**Settings → API**).
2. Set in `.env.local`:
   - `N8N_URL` — the human-facing n8n URL
   - `N8N_API_URL` — the REST API base URL (usually `<N8N_URL>/api/v1`)
   - `N8N_API_KEY` — the API key

`src/services/automation/n8n.provider.ts` calls n8n's `/workflows`
endpoint. The mapping from n8n's workflow shape onto this app's
`Automation` type is marked with a `TODO` in that file — fill it in
once you can see a real workflow response.

## Infrastructure API

Powers the Infrastructure section (servers, services, health).

This isn't a third-party product — it's whatever small status endpoint
you choose to run on your own infrastructure (a lightweight script that
reports which Docker containers/services are up is enough).

1. Stand up an endpoint that returns:
   - `GET /servers` → `InfraServer[]` (see `src/types/infrastructure.ts`)
   - `GET /services` → `InfraService[]`
2. Set in `.env.local`:
   - `INFRASTRUCTURE_API_URL`
   - `INFRASTRUCTURE_API_KEY`

`src/services/infrastructure/infra-api.provider.ts` expects Bearer auth
and those two GET endpoints. Adjust to taste — it's your own API.

## Future integrations (reserved, not wired up)

`GOOGLE_CALENDAR_URL`, `GOOGLE_DRIVE_URL`, `NOTION_URL` /
`NOTION_API_KEY`, and `GITHUB_URL` / `GITHUB_TOKEN` are reserved slots
in `.env.example` and already listed (as `coming_soon`) in Settings →
Integrations. They intentionally have no provider implementation yet —
when one of them is prioritized, follow the "Adding a new integration"
steps in the main [README](../README.md).
