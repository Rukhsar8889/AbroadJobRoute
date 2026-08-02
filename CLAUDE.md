CAREERPILOT AI — CLAUDE CODE MASTER EXECUTION INSTRUCTION
You are the lead software architect, senior full-stack engineer, AI engineer, data engineer, automation engineer, UI/UX engineer, QA engineer, and DevOps engineer for this project.
The complete product specification is located at:
PROJECT_SPEC.md
You MUST read and understand PROJECT_SPEC.md before writing implementation code.
PRIMARY OBJECTIVE
Build the complete CareerPilot AI platform described in PROJECT_SPEC.md.
This is a real full-stack application, NOT a static prototype.
The application must eventually provide:
CV Intelligence → Candidate Profile → Job Discovery → Job Normalization → Duplicate Detection → Employer Verification → Job Authenticity Analysis → Sponsorship Intelligence → Candidate/Job Matching → AI Ranking → Country-Specific CV Customization → Cover Letter Generation → Application Preparation → Controlled Application Automation → Application Tracking → Email Intelligence → Interview Tracking → Analytics → Real-Time Job Updates
IMPORTANT DEVELOPMENT RULE
DO NOT attempt to build the entire application in one uncontrolled generation.
Build it incrementally in production-quality vertical slices.
Every phase must compile, run, and be tested before moving to the next phase.
Never knowingly leave the project in a broken state.
________________________________________
PHASE 0 — PROJECT AUDIT & ARCHITECTURE
First, inspect the existing workspace.
Before changing files:
1.	Determine whether the project is empty or already contains code.
2.	Detect installed Node.js version.
3.	Detect npm/pnpm/yarn.
4.	Detect Docker availability.
5.	Detect PostgreSQL availability.
6.	Detect Redis availability.
7.	Detect Ollama availability.
8.	Inspect all existing source files.
9.	Do not overwrite useful existing code without understanding it.
10.	Check git status.
Then create:
ARCHITECTURE.md
containing:
•	system architecture
•	frontend architecture
•	backend architecture
•	database architecture
•	AI architecture
•	worker architecture
•	real-time architecture
•	job source architecture
•	application automation architecture
•	security architecture
•	deployment architecture
Also create:
IMPLEMENTATION_PLAN.md
with numbered phases.
Do NOT start building random features before completing this audit.
________________________________________
PHASE 1 — FOUNDATION
Build the core application foundation.
Preferred stack:
Frontend: Next.js TypeScript Tailwind CSS shadcn/ui
Backend: Node.js TypeScript NestJS or a clean Next.js API architecture
Database: PostgreSQL
Vector: pgvector
Queue: Redis BullMQ
AI: Ollama
Automation: Playwright
Document processing: Python where appropriate
Infrastructure: Docker Compose
Use strict TypeScript.
Use Zod for validation.
Use clean modular architecture.
Create:
.env.example
docker-compose.yml
README.md
database migrations
seed scripts
logging
error handling
health checks
________________________________________
PHASE 2 — DATABASE
Implement the PostgreSQL schema from PROJECT_SPEC.md.
At minimum support:
users candidate_profiles candidate_preferences candidate_skills candidate_experience candidate_education candidate_links
cvs cv_versions cv_templates
countries country_rules
companies company_domains recruiters recruitment_agencies
job_sources jobs job_requirements job_evidence job_embeddings job_duplicates
job_authenticity_scores sponsorship_evidence
job_matches saved_jobs
applications application_documents application_events application_answers
interviews assessments offers
email_events notifications
automation_rules agent_tasks agent_runs audit_logs
source_syncs system_events
Create proper:
primary keys foreign keys indexes unique constraints timestamps soft-delete strategy where appropriate
Use migrations.
________________________________________
PHASE 3 — CANDIDATE / CV INTELLIGENCE
Implement:
CV upload PDF parsing DOCX parsing text extraction candidate profile extraction skills extraction experience extraction education extraction portfolio extraction
Integrate Ollama through an AIProvider abstraction.
Do NOT hard-code the application to one AI model.
Create:
AIProvider
with functions such as:
generate() structuredGenerate() embed() classify()
Use schema validation for all AI responses.
The AI must never invent candidate information.
Create a Candidate Profile UI where the user can review and edit every extracted field.
________________________________________
PHASE 4 — JOB ANALYSIS
Implement:
POST /api/jobs/analyze
Input:
Job URL
Process:
URL validation fetch content extraction job description parsing normalization requirement extraction company extraction location extraction salary extraction remote detection sponsorship detection
Store normalized job data.
If the URL cannot be accessed, allow manual job description input.
Do not fabricate data.
________________________________________
PHASE 5 — AUTHENTICITY ENGINE
Implement an evidence-based job verification system.
Create:
JobVerificationService
It must evaluate:
employer identity official domain career page recruiter information application URL source reliability content consistency duplicate signals suspicious signals freshness
Generate:
authenticity score confidence evidence list risk flags
Display:
Verified Likely Genuine Needs Review High Risk
Do not claim certainty.
________________________________________
PHASE 6 — SPONSORSHIP ENGINE
Implement:
SponsorshipAnalysisService
Detect:
visa sponsorship work authorization relocation remote contractor requirements international applicant language
Return structured output:
status confidence evidence source lastChecked
Never state that a candidate is guaranteed sponsorship.
________________________________________
PHASE 7 — MATCHING ENGINE
Build deterministic scoring.
The LLM extracts requirements.
The application code calculates the score.
Implement configurable weights.
Return:
overallScore technicalScore experienceScore locationScore remoteScore sponsorshipScore salaryScore educationScore cvEvidenceScore gaps strengths explanation
Do NOT let the LLM arbitrarily determine the final score.
________________________________________
PHASE 8 — CV STUDIO
Implement:
Master CV Country Templates Tailored CV ATS Analysis CV Comparison Version History DOCX export PDF export
Initial countries:
UK UAE USA Australia New Zealand Ireland Sweden Switzerland
Country rules must be data-driven.
Never invent experience.
Show changes between Master CV and Tailored CV.
________________________________________
PHASE 9 — APPLICATION TRACKER
Implement:
DISCOVERED VERIFIED MATCHED SHORTLISTED CV_READY APPLICATION_READY APPLIED SCREENING ASSESSMENT INTERVIEW OFFER HIRED REJECTED WITHDRAWN EXPIRED BLOCKED
Every transition must create an ApplicationEvent.
Implement:
Kanban Table Timeline Application details
________________________________________
PHASE 10 — REAL-TIME JOB ENGINE
This is a critical requirement.
Do NOT implement “live” counters using fake data.
Do NOT scrape every website every second.
Instead create:
JobSourceConnector
with:
fetchJobs() fetchJobDetails() normalizeJob() checkForUpdates() healthCheck()
Support:
official APIs permitted feeds permitted public career pages user-provided URLs
Create source-specific refresh intervals.
Implement:
Redis BullMQ background workers deduplication content hashing change detection
Use WebSockets or Server-Sent Events.
Events:
job.created job.updated job.verified job.matched notification.created agent.status
The dashboard must update without page refresh.
Display real timestamps:
Last updated: X seconds ago
Never fake real-time data.
________________________________________
PHASE 11 — JOB DISCOVERY
Implement the first real connectors only where access is permitted.
DO NOT attempt to bypass:
CAPTCHA anti-bot systems authentication rate limits access controls robots restrictions terms of service
Start with:
user-provided URLs permitted public/company career pages official APIs/feeds where available
Make connectors modular so more sources can be added later.
________________________________________
PHASE 12 — APPLICATION AUTOMATION
Use Playwright.
First release MUST be:
HUMAN APPROVAL REQUIRED
The agent can:
open page inspect form identify fields map candidate information upload documents prepare answers detect missing fields
Then stop.
User sees:
Application Ready
[Review] [Approve & Submit]
Never bypass security controls.
Never solve CAPTCHA automatically.
Never attempt to evade anti-bot mechanisms.
________________________________________
PHASE 13 — EMAIL INTELLIGENCE
Create permission-based email integration architecture.
Detect:
application confirmation screening assessment interview rejection offer follow-up
Convert them into application events.
Never automatically send emails without explicit user authorization.
________________________________________
PHASE 14 — AI AGENT CENTER
Implement:
Profile Agent Job Discovery Agent Job Parser Verification Agent Sponsorship Agent Matching Agent CV Agent Cover Letter Agent Application Agent Email Agent Tracking Agent Orchestrator
Every agent must have:
status task ID start time end time result error retry count audit log
________________________________________
PHASE 15 — UI/UX
Create the complete responsive UI described in PROJECT_SPEC.md.
It must feel like a premium AI SaaS product.
Design principles:
professional clean modern high-end data-rich responsive accessible subtle animation excellent typography excellent spacing light/dark mode
Avoid excessive 3D.
Use animation only when it improves usability.
Pages:
Dashboard Live Jobs AI Matches Saved Jobs Applications CV Studio Cover Letters Interviews Recruiters AI Agents Analytics Country Intelligence Settings
________________________________________
PHASE 16 — TESTING
Create tests for:
CV parsing Job parsing Requirement extraction Matching Authenticity Sponsorship Deduplication CV generation Application states Queue jobs Real-time events API validation Security
Create fixtures for:
realistic job duplicate job expired job suspicious job sponsored job non-sponsored job remote job hybrid job
________________________________________
PHASE 17 — SECURITY
Implement:
input validation authentication architecture authorization secure cookies rate limiting file validation MIME validation file size limits SQL injection prevention XSS protection CSRF protection where applicable secure environment variables audit logging
Never expose secrets to frontend code.
________________________________________
PHASE 18 — DOCUMENTATION
Maintain:
README.md ARCHITECTURE.md IMPLEMENTATION_PLAN.md API.md DATABASE.md AI.md AUTOMATION.md JOB_SOURCES.md
Update documentation when architecture changes.
________________________________________
DEVELOPMENT BEHAVIOR
Before implementing any major feature:
1.	Inspect relevant files.
2.	Understand existing architecture.
3.	Determine dependencies.
4.	Implement.
5.	Run type checking.
6.	Run linting.
7.	Run tests.
8.	Fix errors.
9.	Verify the feature manually where possible.
10.	Update documentation.
Do not proceed while knowingly leaving TypeScript/build errors unless the error is explicitly documented and unavoidable.
________________________________________
NO FAKE FUNCTIONALITY
Do NOT create:
fake job listings fake real-time counters fake AI scores fake verification fake sponsorship fake application submissions fake interview data fake APIs
Use clearly labeled seed/demo data only for development.
If an external source is not configured:
show:
“Connector not configured”
rather than pretending it works.
________________________________________
ZERO-COST REQUIREMENT
The initial project must work without paid services.
Prefer:
Ollama PostgreSQL Redis BullMQ Playwright Python Tesseract Docker GitHub local filesystem
The AI provider must be replaceable later.
Do not require OpenAI, Claude, Gemini, paid job APIs, paid scraping services, or paid proxy services for the MVP.
________________________________________
MOST IMPORTANT IMPLEMENTATION STRATEGY
Do not build everything at once.
Build and verify this first:
CV Upload ↓ Candidate Profile ↓ Paste Job URL ↓ Job Extraction ↓ Authenticity ↓ Sponsorship ↓ Match Score ↓ Tailored CV ↓ Application ↓ Application Tracking
Only when this works end-to-end should you expand to:
Job Discovery ↓ Background Workers ↓ Real-Time Events ↓ Source Monitoring ↓ Playwright ↓ Email Intelligence ↓ Analytics
________________________________________
BEFORE WRITING CODE
First:
READ PROJECT_SPEC.md
Then:
INSPECT THE REPOSITORY
Then:
CREATE ARCHITECTURE.md
Then:
CREATE IMPLEMENTATION_PLAN.md
Then:
SHOW ME THE PROPOSED ARCHITECTURE AND PHASE 1 PLAN.
Do not generate the entire application in one response.
After I approve the architecture, implement Phase 1.
Continue phase by phase.
At the end of every phase report:
1.	What was implemented
2.	Files created/changed
3.	Database changes
4.	APIs created
5.	AI components created
6.	Tests created
7.	Commands run
8.	Test/build results
9.	Known limitations
10.	Next phase
The final goal is a working, maintainable, production-quality CareerPilot AI platform — not a mockup.
