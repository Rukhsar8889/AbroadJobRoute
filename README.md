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

## Local infrastructure (optional)

The included Compose file can run PostgreSQL/pgvector, Redis, and Ollama:

```powershell
docker compose up -d
```

When using Aiven PostgreSQL, you normally do **not** need the local PostgreSQL
container. Configure `DATABASE_URL` with the Aiven URI instead.

## Candidate profile and job application sync

A signed-in candidate opens **Applications**, selects an open position, and lands
on `/apply/<jobId>`. The form is pre-filled from the stored candidate profile and
every submission upserts that profile, so the next application starts from the
latest data.

- `GET /api/candidate/profile` — current user's profile values used for pre-filling
- `POST /api/applications/submit` — multipart submission: validates the form,
  stores the PDF resume, upserts `CandidateProfile`, upserts the `Application`
  (status `APPLIED`), and records an `ApplicationEvent` in one transaction
- `GET /api/candidate/resume/<fileId>` — streams the signed-in user's stored resume

Resumes are written to `DOCUMENT_STORAGE_PATH` (default `./.local/storage`) under
`resumes/<userId>/`, are limited to 5 MB, and must be real PDF files.

Open positions come from ingested `Job` records with status `ACTIVE`; when no
source has synced, the page says so rather than showing invented positions. For
local development only, `prisma/seeds/dev-open-positions.sql` inserts two clearly
labelled `DEV SEED` positions:

```powershell
psql "$env:DATABASE_URL" -f prisma/seeds/dev-open-positions.sql
```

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
