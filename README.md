# AbroadJobRoute

AbroadJobRoute is an evidence-based international career workspace for people
seeking remote and sponsored roles. It is being built as a real full-stack
application: candidate data, documents, jobs, analysis, and application events
are persisted in PostgreSQL rather than presented as demo data.

> **Project status:** foundation, Aiven PostgreSQL schema, account/session API,
> portal navigation, and initial data model are implemented. CV intake, job
> ingestion, matching, application workflows, scheduled permitted sources, and
> AI features are in active development. Unconfigured integrations must remain
> visibly unconfigured; the application does not fabricate jobs or live data.

## Technology

- Next.js 15 App Router, React 19, TypeScript, Tailwind CSS
- PostgreSQL (Aiven supported) with Prisma ORM
- Redis and BullMQ for planned background work
- Ollama through a replaceable local-first AI provider abstraction
- Zod validation, server-side sessions, secure HTTP-only cookies

## Prerequisites

- Node.js 20 or later (Node 24 is used in the current development environment)
- npm 10 or later
- A PostgreSQL database; Aiven PostgreSQL is supported
- Redis and Ollama are optional while their integrations are not configured
- Docker Desktop is optional for local PostgreSQL, Redis, and Ollama

## Installation

```powershell
git clone <your-repository-url>
cd careerpilot-ai
npm ci
Copy-Item .env.example .env
```

Set `DATABASE_URL` in `.env` to your own PostgreSQL connection URI. For Aiven,
keep TLS enabled:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require"
SESSION_SECRET="replace-with-a-random-secret-of-at-least-32-characters"
```

Never commit `.env`, service URIs, API keys, certificates, or user documents.

## Database

Validate configuration and apply migrations:

```powershell
npx prisma validate
npx prisma migrate dev
npx prisma generate
npx prisma studio
```

For a deployment, apply committed migrations only:

```powershell
npx prisma migrate deploy
```

## Run locally

```powershell
npm run dev
```

Open http://localhost:3000. The health endpoint is available at
http://localhost:3000/api/health.

## Quality checks

```powershell
npm run lint
npm run typecheck
npm run build
```

## Local infrastructure

The included Compose file can run PostgreSQL/pgvector, Redis, and Ollama. Use it
whenever the hosted database is unavailable — the application is fully usable
against a local database.

```powershell
npm run db:setup   # starts PostgreSQL + Redis, applies migrations, generates the client
npm run dev
```

`db:setup` expects the local `DATABASE_URL` from `.env.example`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/abroadjobroute"
```

`npm run db:up` and `npm run db:down` start and stop the containers on their
own. When using hosted PostgreSQL (for example Aiven) you do not need the local
container — point `DATABASE_URL` at the service URI instead.

If registration or sign-in reports *"The database is unreachable"*, the
configured `DATABASE_URL` host is not answering. Confirm the host and port
against the provider console (a recreated Aiven service gets a new hostname), or
switch to the local database above.

## Data and source policy

Job ingestion is limited to user-submitted URLs, official APIs, permitted feeds,
and permitted public career pages. The platform does not bypass CAPTCHAs,
authentication, robots restrictions, anti-bot controls, or rate limits.

Sponsorship, remote eligibility, authenticity, match scores, and AI drafts must
be evidence-backed. A job is never represented as guaranteed genuine or
guaranteed sponsored.

## Repository documentation

- [Architecture](ARCHITECTURE.md)
- [Implementation plan](IMPLEMENTATION_PLAN.md)
- [Product specification](PROJECT_SPEC.md)

## Security notes

- Rotate any database password that has been included in a screenshot or chat.
- Use Aiven IP allowlists and TLS (`sslmode=require` at minimum).
- Run `npm audit` before a production deployment and resolve findings through
  controlled dependency updates; do not apply forced upgrades blindly.
