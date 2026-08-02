# AbroadJobRoute implementation plan

This plan keeps the application runnable after each vertical slice. A checked
phase is verified with the repository's lint, typecheck, tests, and production
build where applicable.

1. **Audit and architecture** — inventory the starter, document architecture,
   confirm runtime/dependency availability, and preserve useful configuration.
2. **Foundation** — add environment validation, logging, health checks, an
   accessible product shell, shared API/error conventions, AI abstraction, and
   Docker/local setup documentation.
3. **Data layer** — implement the Prisma schema, migrations, country-rule seed,
   owner-scoped repository utilities, and data lifecycle rules.
4. **Identity and privacy** — implement registration, secure session auth,
   password recovery integration boundary, authorization, audit records, export,
   and deletion flows.
5. **Candidate and CV intelligence** — secure upload/extraction, profile review,
   master-CV immutability, structured AI extraction, and CV version history.
6. **Job intelligence MVP** — user URL/manual-text analysis, normalization,
   explicit evidence capture, authenticity, sponsorship, remote analysis,
   deduplication, and deterministic candidate matching.
7. **CV Studio and applications** — tailored document drafts, ATS analysis,
   cover letters, review/diff, application state machine, events, Kanban/table/
   timeline, interviews, assessments, and offers.
8. **Discovery and live operations** — permitted connector framework, source
   health and sync history, queues, caching/change detection, SSE events,
   notifications, and source-aware dashboard.
9. **Controlled automation and integrations** — approval-gated Playwright form
   preparation, email integration boundary, agent run observability, and command
   center.
10. **Analytics, hardening, and release** — privacy/security review, tests,
    accessibility/performance work, deployment configuration, and complete
    operational documentation.

## Current implementation target

The immediate target is phases 1–3 plus the foundations required to start the
CV-to-application MVP safely. External integrations remain disabled until the
user configures permitted credentials or a reachable local service.
