# AbroadJobRoute architecture

## Scope and guiding principles

AbroadJobRoute is a local-first, evidence-based career operating system for
candidates seeking international, remote, or sponsored roles. It is designed
around the first complete vertical slice:

`master CV -> candidate profile -> job URL/text -> evidence-based analysis -> deterministic match -> tailored documents -> application timeline`

Critical facts, score calculation, authorization, state transitions, and source
access are implemented in code. AI only extracts or drafts structured content
which is validated before use. The product never invents candidate, job,
sponsorship, company, or application information.

## System architecture

```mermaid
flowchart LR
  UI[Next.js App Router UI] --> API[Route handlers / service layer]
  API --> DB[(PostgreSQL + pgvector)]
  API --> Storage[Private document storage]
  API --> Queue[(Redis / BullMQ)]
  Queue --> Worker[Worker processes]
  Worker --> AI[Ollama via AIProvider]
  Worker --> Sources[Permitted sources only]
  Worker --> Events[System event publisher]
  Events --> SSE[SSE stream]
  SSE --> UI
```

The Next.js application is the web/API boundary. Long-running document,
ingestion, AI, embedding, and automation work is queued and executed outside
ordinary HTTP requests. Local development runs PostgreSQL/pgvector, Redis, and
Ollama in Docker Compose; each dependency can be configured independently.

## Frontend

- Next.js 15 App Router, React 19, strict TypeScript, and Tailwind CSS.
- Server Components load user-scoped data; Client Components are limited to
  interactive forms, live views, document review, and event subscriptions.
- Responsive application shell with accessible navigation, semantic controls,
  keyboard support, loading, empty, and error states.
- The UI displays source timestamps and evidence, never synthetic “live” data.
- Route segments cover onboarding, profile, CV Studio, jobs, applications,
  interviews, analytics, agents, country intelligence, and settings.

## API and service layer

Route handlers are small adapters that authenticate, authorize, parse Zod
schemas, call services, and return consistent problem responses. Domain services
are framework-independent and live under `src/lib` / `src/modules`:

- identity, sessions, account privacy, audit logging, and rate limiting;
- candidate profile and document lifecycle;
- job normalization, deduplication, requirement extraction, and intelligence;
- deterministic matching, recommendation, and application state machine;
- CV/cover-letter generation and ATS checks;
- notifications, events, and worker orchestration.

Every database query is scoped to the current user when it touches candidate or
application data. Server-only modules keep database, Redis, filesystem, and AI
credentials out of browser bundles.

## Database

PostgreSQL is the system of record and pgvector stores optional embeddings.
Prisma manages schema and migrations; database constraints supplement service
validation. Tables are grouped by bounded context:

| Context | Core entities |
| --- | --- |
| Identity | users, sessions, audit_logs, account deletion/export requests |
| Candidate | candidate_profiles, preferences, skills, experience, education, links |
| Documents | cvs, cv_versions, document assets, templates, generated cover letters |
| Intelligence | countries, country_rules, companies, domains, recruiters, sources, jobs, requirements, evidence, scores, sponsorship records, matches, duplicates |
| Applications | saved_jobs, applications, application_documents, answers, events, interviews, assessments, offers |
| Operations | source_syncs, notifications, agent tasks/runs, automation rules, system events |

Soft deletion is used for user-owned records where retention is useful. Foreign
keys, owner indexes, unique source identifiers, canonical URLs, hashes, and
timestamps make ingestion and data isolation reliable.

## AI architecture

`AIProvider` exposes `generate`, `structuredGenerate`, `embed`, and `classify`.
The default implementation is Ollama and is enabled only when configured. Each
structured result uses a task-specific Zod schema, strict prompt constraints,
bounded retries, audit metadata, and a safe unavailable-provider result.

AI output may identify evidence or produce drafts; it cannot set an authoritative
score, add candidate history, submit an application, or override validation.
Provider/model configuration is environment driven so paid services remain
optional.

## Job intelligence and sources

Connectors implement a common contract for fetch, detail lookup, normalize,
update checks, and health. Only official APIs, permitted feeds, permitted public
career pages, government portals, recruitment sources, and user-provided URLs
are eligible. Connectors honour access controls, robots policies where relevant,
rate limits, ETags/Last-Modified, and source-specific intervals.

Raw payloads are retained with provenance. The pipeline validates, normalizes,
hashes, deduplicates, resolves companies, extracts requirements, evaluates
authenticity/sponsorship/remote eligibility, embeds when available, matches, and
emits a real system event. If a connector is absent the UI says so; it never
pretends a source is live.

## Matching and verification

Authenticity, sponsorship, remote eligibility, and job matching are separate,
evidence-backed outputs. Deterministic code calculates scores from normalized
data and configurable weights. Results expose factor scores, evidence, gaps,
confidence, and risks. “Verified” means evidence supports an assessment, not a
guarantee. Country rules and CV conventions are data-driven records.

## Workers and real-time events

BullMQ queues run source synchronization, job analysis, matching, document
generation, notifications, and permitted application preparation. Jobs have
ids, attempts, exponential backoff, structured logs, and dead-letter visibility.
Redis pub/sub backs the event publisher; Server-Sent Events delivers authorized,
user-scoped updates to browsers. The dashboard only updates after persisted
events and displays their real timestamps.

## Application automation

Automation begins in `HUMAN_APPROVAL_REQUIRED` mode. A Playwright worker may
inspect an accessible form, map verified profile fields, prepare files and
answers, and then halt for the user to review. It must not solve CAPTCHAs,
bypass authentication or anti-bot mechanisms, evade limits, or submit without
explicit approval. Blocked flows are recorded as manual actions required.

## Security and privacy

- Secure, HttpOnly, SameSite session cookies; session rotation and expiry.
- Password hashing, authorization checks, CSRF protections for cookie-authenticated
  mutations, request rate limits, and Zod validation at all boundaries.
- Private documents use generated server-side identifiers; MIME, signature, and
  size validation occur before storage.
- CSP/security headers, output encoding, parameterized Prisma access, encrypted
  transport in deployment, and no secrets in client code.
- Audit records capture security-sensitive actions and application transitions.
- Export and deletion flows are explicit, asynchronous, user-scoped operations.

## Deployment

Docker Compose provides local PostgreSQL with pgvector, Redis, and Ollama.
Production deploys the web process, worker process, PostgreSQL, Redis, private
object storage, and an optional Ollama service independently. Environment
validation fails fast when a required secret or endpoint is missing. Health and
readiness endpoints report dependency status without exposing sensitive details.
