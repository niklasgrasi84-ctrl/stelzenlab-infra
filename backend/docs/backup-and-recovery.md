# Backup & Recovery

Documented now, ahead of a real database, so the data-classification
decisions are made deliberately rather than retrofitted.

## Data classification

| Data | Source of truth | Persistent today? | Needs backup? | Reproducible? |
| --- | --- | --- | --- | --- |
| Users, organizations, roles | Mock: `src/auth/mock-users.ts` (code). Real: Supabase `profiles`/`auth.users` | No (mock) / Yes (once Supabase is live) | Yes, once real | No — source of identity |
| CRM leads/customers | Mock: in-memory `Map` (`services/crm/mock-crm.provider.ts`), lost on restart. Real: Twenty CRM's own database | No (mock) / Twenty owns it (real) | Twenty's responsibility once connected — this backend doesn't duplicate CRM storage | No — customer data |
| Company Brain items | Mock: in-memory. Real: Supabase `knowledge_items` (+ pgvector) | No (mock) / Yes (once Supabase is live) | Yes, once real | Partially — often re-derivable from source documents |
| Projects/tasks | Mock: in-memory `Map` (`services/projects/projects.service.ts`) | No | Yes, once a real store replaces the in-memory one | No |
| Automations config | Mock: hardcoded list. Real: n8n's own database | No (mock) / n8n owns it | n8n's responsibility | No |
| Audit logs | In-memory ring buffer (last 1000) + `audit` log stream. Real: Supabase `audit_logs` table (write-through, non-blocking) | Partial (log stream only, if shipped to a log aggregator) | Yes — compliance/security record | No — historical record |
| Security events | In-memory ring buffer (last 500) + `security` log stream | Partial (log stream only) | Recommended — forensic value | No |
| Secrets (`.env`) | Operator-managed, outside this repo | N/A | Yes — via your secret manager, **never** as a code backup | No — must be provisioned per environment |
| Infrastructure status | Always live-fetched (no cache/store) | No | No | Yes — re-fetched from the source |

## What this backend is NOT responsible for backing up

- **Twenty CRM's data** — Twenty is the system of record for
  leads/customers/deals once connected; back it up at that layer.
- **n8n's workflow definitions and execution history** — n8n's own
  responsibility.
- **Hermes' model weights/config** — not this backend's concern.

This backend's own responsibility, once Supabase is connected, is
`audit_logs` and (if used) `knowledge_items` — both live in Supabase,
so Supabase's own point-in-time recovery / backup features are the
mechanism, not anything custom here.

## Recovery posture today (Mock Mode)

All Mock Mode state is intentionally ephemeral (in-memory, per-process)
— restarting the server resets it to the seeded demo data. This is
correct behavior for a mode whose entire purpose is "run with zero
external dependencies," not a gap to fix.

## Recovery posture once real integrations are live

1. **Auth/RBAC**: recoverable from Supabase directly (its own backup/PITR).
2. **Audit trail**: recoverable from the `audit_logs` table (Supabase)
   plus whatever log aggregator ingests the `audit` log stream —
   redundancy is intentional (see `docs/security.md` → "Logging").
3. **CRM/Automations**: recoverable from Twenty/n8n respectively — this
   backend holds no independent copy to restore from, so their own
   backup posture is what matters.
4. **Company Brain**: recoverable from Supabase, and additionally from
   original source documents where `knowledge_items` was populated by
   ingesting them (re-ingestion is a valid recovery path, not just
   restore-from-backup).

## Open items for when a real database exists

- Define Supabase backup/PITR retention explicitly (project settings,
  not code).
- Decide whether `audit_logs` needs longer retention than operational
  data — likely yes, for compliance.
- Add a migration tool (see the main README's "Adding a new
  integration" — migrations aren't implemented yet since there's no
  live schema to migrate).
