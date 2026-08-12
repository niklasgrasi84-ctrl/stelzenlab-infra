# stelzenlab-infra

This repository hosts Stelzen Lab's internal infrastructure and tooling.

## Stelzen Lab OS

The company operating system — Hermes (AI), CRM, Company Brain,
Projects, Automations, Business, and Infrastructure — is split into:

- [`web/`](web/) — the frontend (Next.js). See [`web/README.md`](web/README.md).
- [`backend/`](backend/) — the API/security backend (Fastify) every
  integration sits behind. See [`backend/README.md`](backend/README.md)
  and [`backend/docs/security.md`](backend/docs/security.md).

Both run fully in Demo/Mock Mode with zero external credentials.

## `hermes-memory-api/`

Reserved for the Hermes memory API service (see `AGENTS.md` for current
server-side infrastructure notes).
