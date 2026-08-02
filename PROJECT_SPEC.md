CareerPilot AI — Complete Product & Technical Specification

Version: 1.0
Document: PROJECT_SPEC.md
Product Type: AI-powered international job intelligence, sponsorship discovery, CV optimization, and application management platform
Initial Target Users: Candidates in Pakistan seeking remote and sponsored employment opportunities internationally

1. PRODUCT OVERVIEW
1.1 Product Name

CareerPilot AI

1.2 Product Vision

CareerPilot AI is an intelligent career operating system that brings international job discovery, job authenticity analysis, sponsorship intelligence, candidate-job matching, CV customization, application preparation, controlled application automation, and hiring-process tracking into one platform.

The platform is initially designed for candidates located in Pakistan seeking opportunities in:

UAE
United Kingdom
United States
New Zealand
Australia
Ireland
Sweden
Switzerland

The architecture must support additional countries in the future.

2. CORE PROBLEM

International candidates currently have to search across many disconnected platforms:

LinkedIn
Indeed
SEEK
Bayt
Glassdoor
company career pages
recruitment agencies
staffing firms
government job portals
remote job boards
country-specific employment platforms

They must manually determine:

whether the employer is genuine
whether the vacancy is still active
whether sponsorship is available
whether remote work is allowed
whether their skills match
whether they meet the experience requirements
how to customize their CV
which CV format to use
how to track applications
when to follow up
whether an interview has been scheduled

CareerPilot AI should centralize these tasks.

3. CORE PRODUCT PROMISE

The platform should provide:

One intelligent career command center that continuously discovers, verifies, understands, prioritizes, prepares, and tracks international job opportunities.

The intended user flow is:

USER
 ↓
UPLOAD MASTER CV
 ↓
AI CANDIDATE PROFILE
 ↓
SET CAREER PREFERENCES
 ↓
DISCOVER JOBS
 ↓
NORMALIZE JOB DATA
 ↓
REMOVE DUPLICATES
 ↓
VERIFY EMPLOYER/JOB
 ↓
ANALYZE SPONSORSHIP
 ↓
ANALYZE REMOTE ELIGIBILITY
 ↓
MATCH AGAINST CANDIDATE
 ↓
RANK OPPORTUNITY
 ↓
GENERATE COUNTRY-SPECIFIC CV
 ↓
GENERATE COVER LETTER
 ↓
PREPARE APPLICATION
 ↓
USER REVIEW / APPROVAL
 ↓
PERMITTED APPLICATION AUTOMATION
 ↓
TRACK APPLICATION
 ↓
EMAIL INTELLIGENCE
 ↓
INTERVIEW
 ↓
OFFER / REJECTION
4. IMPORTANT REAL-TIME REQUIREMENT

The application must feel continuously live.

However:

DO NOT scrape every website every second.

That is technically inefficient, unreliable, potentially prohibited, and unnecessary.

Instead implement a real-time event-driven architecture using:

official APIs where available
permitted feeds
permitted public job sources
permitted company career pages
user-provided URLs
source-specific polling intervals
background workers
incremental synchronization
change detection
content hashes
duplicate detection
Redis queues
WebSockets or Server-Sent Events

The important requirement is:

Whenever a new job is legitimately detected by the ingestion system, the user's dashboard should receive the update immediately without requiring a page refresh.

Example:

SOURCE
 ↓
DISCOVERY
 ↓
RAW JOB
 ↓
NORMALIZATION
 ↓
DEDUPLICATION
 ↓
COMPANY RESOLUTION
 ↓
AUTHENTICITY ANALYSIS
 ↓
SPONSORSHIP ANALYSIS
 ↓
EMBEDDING
 ↓
CANDIDATE MATCH
 ↓
DATABASE
 ↓
EVENT
 ↓
WEBSOCKET / SSE
 ↓
USER DASHBOARD
5. INITIAL COUNTRIES

The initial country set is:

UAE
United Kingdom
United States
New Zealand
Australia
Ireland
Sweden
Switzerland

The architecture must allow adding countries without modifying core business logic.

6. COUNTRY INTELLIGENCE

Create a country configuration system.

Each country should have:

country
countryCode
currency
cvConventions
resumeConventions
commonJobSources
employmentTerminology
remoteWorkConsiderations
sponsorshipTerminology
workAuthorizationTerminology
recruitmentPractices
salaryFormatting
countrySpecificNotes
sourceReferences
lastChecked
version

Country rules must be data-driven.

Do not hard-code country-specific rules throughout the application.

7. USER ACCOUNT

Users should be able to:

register
login
logout
reset password
manage profile
upload CV
manage preferences
manage job alerts
manage automation settings
manage integrations
export data
delete account
8. CANDIDATE PROFILE

The candidate profile is the core intelligence layer.

It should contain:

Personal
name
professional title
location
country
city
email
phone
profile photo optional
Professional
professional summary
total experience
target roles
industries
seniority
employment preferences
Technical
frontend skills
backend skills
database skills
cloud skills
DevOps skills
CMS skills
design skills
SEO skills
AI skills
automation skills
Experience

Each experience entry:

company
role
startDate
endDate
current
description
responsibilities
achievements
technologies
industry
Education
institution
degree
field
startDate
endDate
grade
Certifications
name
issuer
date
credential
Links
LinkedIn
GitHub
portfolio
personal website
other relevant links
9. CV UPLOAD

Support:

PDF
DOCX
TXT

Optional future support:

scanned PDF
images

For scanned documents, OCR may be used.

The uploaded document should be stored securely.

The system should extract text before AI processing.

10. CV PARSING

The CV parser must extract structured information.

Extract:

candidate name
professional title
summary
skills
experience
achievements
education
certifications
projects
links
languages
industries
years of experience

The AI must never invent information.

If information is missing:

null

or:

not_found

must be used.

Never fill missing experience with assumptions.

11. MASTER CV

The user has one canonical:

MASTER CV

The master CV is the source of truth.

Every customized CV must derive from the master CV.

Never modify the master CV automatically without explicit user permission.

12. CANDIDATE PREFERENCES

Allow users to configure:

targetCountries[]
targetRoles[]
targetIndustries[]
remotePreference
sponsorshipRequired
relocationPreference
minimumSalary
salaryCurrency
employmentTypes[]
minimumMatchScore
minimumAuthenticityScore
minimumSponsorshipConfidence
maximumExperienceGap
preferredTechnologies[]
excludedTechnologies[]
preferredCompanies[]
excludedCompanies[]
maximumApplicationsPerDay
applicationApprovalRequired
13. JOB SOURCE ARCHITECTURE

Every source must implement a common interface.

Example:

interface JobSourceConnector {
  fetchJobs(): Promise<RawJob[]>;
  fetchJobDetails(id: string): Promise<RawJob | null>;
  normalizeJob(job: RawJob): Promise<NormalizedJob>;
  checkForUpdates(): Promise<SourceUpdate[]>;
  healthCheck(): Promise<SourceHealth>;
}

The connector architecture must be modular.

Categories:

official APIs
permitted feeds
permitted public job pages
permitted company career pages
user-submitted URLs

Do not design the system around one source.

14. SOURCE MANAGEMENT

Each source should contain:

id
name
type
country
baseUrl
enabled
refreshInterval
lastSync
lastSuccessfulSync
lastFailure
jobsDiscovered
jobsUpdated
jobsRejected
healthStatus

Health statuses:

HEALTHY
DEGRADED
FAILED
DISABLED
NOT_CONFIGURED
15. JOB INGESTION

Every job must go through:

FETCH
 ↓
RAW STORAGE
 ↓
NORMALIZATION
 ↓
VALIDATION
 ↓
DUPLICATE DETECTION
 ↓
COMPANY RESOLUTION
 ↓
REQUIREMENT EXTRACTION
 ↓
AUTHENTICITY ANALYSIS
 ↓
SPONSORSHIP ANALYSIS
 ↓
REMOTE ANALYSIS
 ↓
EMBEDDING
 ↓
MATCHING
 ↓
RANKING
 ↓
DATABASE
 ↓
REAL-TIME EVENT
16. NORMALIZED JOB MODEL

Every normalized job should support:

id
sourceId
externalId
canonicalUrl
applicationUrl
title
companyId
companyName
recruiterId
country
city
location
remoteType
employmentType
seniority
salaryMin
salaryMax
salaryCurrency
description
responsibilities
requirements
skills
educationRequirements
experienceRequirement
certifications
visaSponsorship
relocationSupport
workAuthorization
postedAt
updatedAt
sourceCheckedAt
lastSeenAt
expiresAt
status
contentHash
createdAt
updatedAt
17. JOB FRESHNESS

Each job must contain:

postedAt
updatedAt
sourceCheckedAt
lastVerifiedAt
lastSeenAt
expiresAt

Labels:

NEW
UPDATED
RECENT
AGING
EXPIRED

The system must prioritize fresh jobs.

18. JOB DEDUPLICATION

The same job may exist on multiple sources.

Detect duplicates using:

external job ID
canonical URL
application URL
normalized company
normalized title
location
salary
posting date
description hash
semantic similarity
embeddings

The UI should show:

Found on 4 sources

The user should be able to view the source list.

19. COMPANY RESOLUTION

Resolve companies into a canonical entity.

Company model:

id
name
legalName
website
domain
country
industry
size
description
verified
verificationScore
createdAt
updatedAt

Support aliases.

Example:

Company A
company-a.com
Company A Ltd.
Company A Technologies

should potentially map to the same company entity after verification.

20. EMPLOYER VERIFICATION

Create:

Employer Verification Engine

Evaluate:

company domain
official website
company career page
company identity
recruiter email
application domain
source consistency
domain consistency
company presence
suspicious signals

Return:

verificationStatus
verificationScore
confidence
evidence[]
riskFlags[]
lastVerifiedAt

Statuses:

VERIFIED
LIKELY_GENUINE
NEEDS_REVIEW
HIGH_RISK
UNKNOWN

Never guarantee authenticity.

21. JOB AUTHENTICITY SCORE

Each job receives:

Authenticity Score: 0–100

Possible components:

Employer Identity
Official Website
Application Domain
Recruiter Identity
Source Reliability
Content Consistency
Duplicate Risk
Suspicious Language
Salary Plausibility
Freshness

The scoring system must be explainable.

Example:

AUTHENTICITY
94%

Employer Identity       ✓
Official Website        ✓
Career Page             ✓
Application Domain      ✓
Source Reliability     ✓
Freshness              ✓
22. SPONSORSHIP INTELLIGENCE

Create:

Sponsorship Analysis Engine

Detect:

visa sponsorship
work visa sponsorship
work permit support
relocation assistance
employer sponsorship
international candidate support
remote work
contractor restrictions
work authorization requirements

Classifications:

EXPLICITLY_SUPPORTED
STRONG_EVIDENCE
POSSIBLE
UNCLEAR
NOT_MENTIONED
NOT_SUPPORTED

Also return:

confidence
evidence[]
source
lastChecked

Never claim guaranteed sponsorship.

23. REMOTE WORK ANALYSIS

Detect:

REMOTE
HYBRID
ONSITE
REMOTE_WITH_COUNTRY_RESTRICTIONS
UNKNOWN

Example:

Remote: Yes
Country restriction: UK only

This must not be treated as globally remote.

24. REQUIREMENT EXTRACTION

AI should convert unstructured job descriptions into:

requiredSkills[]
preferredSkills[]
requiredExperience
preferredExperience
educationRequirements[]
certifications[]
languages[]
locationRequirements[]
remoteRequirements[]
authorizationRequirements[]
sponsorshipInformation
salaryInformation
employmentType
seniority
25. CANDIDATE/JOB MATCHING

Matching must be explainable.

Recommended initial weights:

Technical Skills        30%
Experience              15%
Location                10%
Sponsorship             15%
Education                5%
Salary                   5%
Industry                 5%
CV Evidence             10%
Other Requirements       5%

Total:

100%

These weights must be configurable.

26. MATCH SCORE

Return:

overallScore
technicalScore
experienceScore
locationScore
remoteScore
sponsorshipScore
salaryScore
educationScore
cvEvidenceScore
strengths[]
gaps[]
explanation

Example:

MATCH
94%

Technical Skills       97%
Experience             95%
Location               100%
Remote                 100%
Sponsorship             85%
Salary                  90%
Education              100%
CV Evidence             94%
27. NO FALSE MATCHING

If a candidate does not have a required skill:

Do not say they have it.

Example:

AWS — Not found in candidate profile

not:

AWS — Strong

The system can identify transferable skills but must label them as transferable.

28. JOB PRIORITY ENGINE

Each job should receive:

priorityScore
recommendation

Recommendations:

APPLY_NOW
HIGH_PRIORITY
STRONG_MATCH
CONSIDER
LOW_MATCH
DO_NOT_APPLY

Priority can consider:

match score
authenticity
sponsorship
remote compatibility
salary
freshness
user preferences
application complexity
29. AI CAREER RECOMMENDATIONS

For every job, show:

WHY THIS JOB MATCHES

✓ React
✓ Next.js
✓ Node.js
✓ TypeScript
✓ Full-stack experience

POTENTIAL GAPS

⚠ AWS
⚠ Leadership experience

The explanation must be grounded in actual candidate/job data.

30. COUNTRY-SPECIFIC CV ENGINE

The CV engine receives:

Master CV
+
Job Description
+
Country Rules
+
Candidate Preferences

and generates:

Tailored CV

The system must maintain version history.

Example:

Master CV
UK_FullStack_CompanyA_v1
UAE_SoftwareEngineer_CompanyB_v1
Australia_ReactDeveloper_CompanyC_v1
31. CV CUSTOMIZATION RULES

The system may:

reorder skills
rewrite summaries
emphasize relevant experience
emphasize relevant achievements
optimize terminology
improve formatting
improve ATS compatibility
adapt country conventions

The system may NOT:

invent employers
invent projects
invent certifications
invent achievements
invent skills
invent job titles
fabricate years of experience
32. ATS ANALYSIS

Every tailored CV should receive:

ATS Score
Keyword Coverage
Experience Relevance
Formatting
Readability
Missing Keywords
Suggestions

Example:

ATS SCORE
92/100

Keyword Coverage       94%
Experience Relevance   91%
Formatting             98%
Readability            95%

Only recommend keywords that are truthful for the candidate.

33. CV COMPARISON

Show:

MASTER CV
vs
TAILORED CV

Highlight:

ADDED
REMOVED
REORDERED
REWRITTEN

Allow the user to accept/reject modifications.

34. COVER LETTER ENGINE

Generate a job-specific cover letter using:

candidate information
verified job information
company information
country context

Never invent company facts.

Allow:

generate
regenerate
edit
save
export
35. DOCUMENT GENERATION

Support:

PDF
DOCX

Documents should be:

ATS-friendly
readable
professionally formatted
country-appropriate
consistent

Avoid overly graphic CVs that cannot be parsed correctly by ATS systems.

36. APPLICATION MANAGEMENT

Application lifecycle:

DISCOVERED
VERIFIED
MATCHED
SHORTLISTED
CV_READY
APPLICATION_READY
APPLIED
SCREENING
ASSESSMENT
INTERVIEW
OFFER
HIRED
REJECTED
WITHDRAWN
EXPIRED
BLOCKED

Every transition must create an event.

37. APPLICATION ENTITY

Each application should support:

id
userId
jobId
cvVersionId
coverLetterId
status
appliedAt
lastUpdatedAt
nextAction
notes
source
externalApplicationId
38. APPLICATION TIMELINE

Example:

2 Aug
Job discovered

2 Aug
AI verification completed

2 Aug
Match score: 94%

2 Aug
CV customized

2 Aug
Application prepared

2 Aug
User approved

2 Aug
Application submitted

4 Aug
Recruiter response

6 Aug
Interview scheduled
39. APPLICATION AUTOMATION

Use Playwright where legally and technically appropriate.

The initial mode must be:

HUMAN_APPROVAL_REQUIRED

The system can:

open application URL
inspect form fields
map candidate data
fill permitted fields
upload CV
upload cover letter
prepare answers
identify missing fields

Then stop for review.

User sees:

APPLICATION READY

[Review]
[Approve & Submit]
40. AUTOMATION RESTRICTIONS

Never:

bypass CAPTCHA
bypass authentication
bypass anti-bot controls
evade rate limits
circumvent access restrictions
use prohibited scraping methods
automatically submit without configured approval
fabricate application answers

If automation is blocked:

MANUAL ACTION REQUIRED
41. APPLICATION ANSWER ENGINE

For application questions:

Question
Candidate Evidence
Suggested Answer
Confidence

The user must be able to edit answers.

Never invent factual answers.

For example:

Do you have 5 years of AWS experience?

Candidate evidence:
No verified AWS experience found.

Suggested answer:
No — not directly.
42. EMAIL INTELLIGENCE

Optional integration with user-authorized email.

Detect:

application confirmation
recruiter contact
screening
assessment
interview
rejection
offer
follow-up

Convert email events into application events.

Example:

EMAIL DETECTED

"We would like to invite you to a technical interview."

Application:
Senior Full Stack Developer

Stage:

SCREENING
→
INTERVIEW

Never send email automatically without explicit permission.

43. INTERVIEW MANAGEMENT

Interview entity:

applicationId
type
date
time
timezone
meetingUrl
interviewer
notes
status

Types:

HR
technical
coding
manager
culture
final
44. INTERVIEW PREPARATION

Future AI feature:

For a selected job:

Generate:

likely interview questions
technical topics
company-specific questions based only on verified data
candidate-specific talking points
STAR examples from candidate's actual experience

Never fabricate company information.

45. OFFER TRACKING

Track:

salary
currency
benefits
location
remote status
sponsorship
start date
offer deadline
notes
46. JOB ALERTS

Allow:

Instant
Hourly
Daily
Weekly

Filters:

country
role
remote
sponsorship
match score
authenticity
salary

Instant mode should notify when an actual qualifying job is detected.

47. REAL-TIME EVENT SYSTEM

Use Redis + WebSockets or SSE.

Events:

job.created
job.updated
job.expired
job.verified
job.matched
job.sponsorship.updated
application.updated
application.submitted
email.received
interview.created
agent.started
agent.completed
agent.failed
notification.created
48. LIVE JOB DASHBOARD

The dashboard should show:

● LIVE JOB INTELLIGENCE

New jobs detected
Updated jobs
High-match jobs
Sponsored opportunities
Verified employers

When a new job arrives:

show notification
update counter
insert job card
update match feed
do not reload page
49. GLOBAL SEARCH

Support natural-language search.

Examples:

Find remote React jobs in the UK with sponsorship.

Find jobs where my match is above 85%.

Show verified employers hiring Next.js developers.

Find New Zealand jobs posted today.

Show jobs discovered in the last hour.

Show applications waiting for response.

Convert natural language to structured filters.

50. AI COMMAND BAR

Create:

ASK CAREERPILOT

Example commands:

Find me sponsored Full Stack jobs in the UK.

Why did this job get 72%?

Create a UK CV for this job.

Prepare my application.

Show my strongest opportunities.

Which country gives me the best interview rate?

Show applications waiting for response.

The assistant must operate on actual application data.

51. AI AGENTS

Agents:

Profile Agent
Job Discovery Agent
Job Parser Agent
Verification Agent
Sponsorship Agent
Matching Agent
CV Agent
Cover Letter Agent
Application Agent
Email Agent
Tracking Agent
Analytics Agent
Orchestrator Agent

Each agent must have:

id
type
status
task
startedAt
completedAt
result
error
retryCount
52. AGENT STATUS

Statuses:

IDLE
RUNNING
WAITING
COMPLETED
FAILED
REQUIRES_REVIEW
53. BACKGROUND JOB QUEUES

Use:

Redis
BullMQ

Queues:

job-discovery
job-normalization
job-deduplication
job-verification
sponsorship-analysis
embedding-generation
candidate-matching
cv-generation
document-generation
application-preparation
email-processing
notifications
analytics

Each job needs:

retry
timeout
idempotency
failure handling
dead-letter support
logging
54. VECTOR SEARCH

Use pgvector.

Generate embeddings for:

candidate profile
candidate skills
jobs
requirements
experience

Use semantic search to find:

similar jobs
transferable skills
related experience
candidate-job similarity

Vector similarity must complement deterministic scoring, not replace it.

55. AI PROVIDER

Create an abstraction:

interface AIProvider {
  generate(prompt: string): Promise<string>;
  structuredGenerate<T>(prompt: string, schema: Schema<T>): Promise<T>;
  embed(text: string): Promise<number[]>;
  classify(input: string): Promise<string>;
}

Initial provider:

Ollama

Future providers may include:

OpenAI-compatible APIs
local models
other providers

Do not couple business logic to one provider.

56. LOCAL AI

Initial environment should support local AI.

Recommended:

Ollama
PostgreSQL
pgvector
Redis
BullMQ
Playwright
Docker

No paid AI service should be required for the MVP.

57. AI OUTPUT VALIDATION

All structured AI output must be validated.

Use:

Zod

Pipeline:

AI
 ↓
JSON
 ↓
Schema validation
 ↓
Valid?
 ├── YES → Continue
 └── NO → Repair / Retry

Never trust raw AI output.

58. DATABASE

Use PostgreSQL.

Required entities:

users

candidate_profiles
candidate_preferences
candidate_skills
candidate_experience
candidate_education
candidate_certifications
candidate_links

cvs
cv_versions
cv_templates

countries
country_rules

companies
company_domains
recruiters
recruitment_agencies

job_sources
source_syncs
jobs
job_requirements
job_evidence
job_embeddings
job_duplicates

job_authenticity_scores
sponsorship_evidence

job_matches
saved_jobs

applications
application_documents
application_events
application_answers

interviews
assessments
offers

email_events
notifications

automation_rules
agent_tasks
agent_runs

audit_logs
system_events
59. API ARCHITECTURE

Example endpoints:

POST /api/auth/register
POST /api/auth/login

POST /api/candidates/cv/upload
GET  /api/candidates/profile
PUT  /api/candidates/profile

GET  /api/jobs
GET  /api/jobs/:id
POST /api/jobs/analyze
POST /api/jobs/:id/verify
POST /api/jobs/:id/match

POST /api/cv/generate
POST /api/cv/analyze

POST /api/cover-letter/generate

GET  /api/applications
POST /api/applications
GET  /api/applications/:id
PATCH /api/applications/:id

POST /api/automation/prepare
POST /api/automation/approve

GET /api/analytics

GET /api/notifications

GET /api/agents

GET /api/sources
GET /api/sources/:id/health
60. FRONTEND

Recommended:

Next.js
TypeScript
Tailwind CSS
shadcn/ui
Recharts
Framer Motion

Use reusable components.

61. MAIN NAVIGATION

Sidebar:

Dashboard
Live Jobs
AI Matches
Saved Jobs
Applications
CV Studio
Cover Letters
Interviews
Recruiters
AI Agents
Analytics
Country Intelligence
Settings

Global:

Search
Notifications
AI Command Bar
User Profile
62. DASHBOARD

Header:

CareerPilot AI

● LIVE
Job Intelligence Active

Notifications
Profile

Greeting:

Good morning

Your AI career intelligence is active.

Cards:

New Jobs
Verified Jobs
High Match Jobs
Sponsored Jobs
Applications
Interviews
Offers

Career Score:

87/100
63. LIVE JOB FEED

Example:

┌─────────────────────────────────────┐
│ ● LIVE JOB INTELLIGENCE             │
│                                     │
│ Senior Full Stack Developer         │
│ Company                             │
│ 🇬🇧 United Kingdom · Remote         │
│                                     │
│ Match          94%                  │
│ Authenticity   96%                  │
│ Sponsorship    82%                  │
│                                     │
│ [View Job] [Generate CV]            │
└─────────────────────────────────────┘

New jobs should animate into the feed subtly.

64. JOB DETAIL PAGE

Show:

Title
Company
Location
Remote
Salary
Source
Posted Date
Updated Date

Actions:

Apply
Save
Generate CV
Generate Cover Letter
Analyze Again

Scores:

Candidate Match
Authenticity
Sponsorship
Remote
Freshness

Sections:

Why You Match
Requirements
Skill Analysis
Company Intelligence
Sponsorship Evidence
Authenticity Evidence
Potential Gaps
Application Strategy
AI Recommendation
65. CV STUDIO

Sections:

Master CV
Tailored CVs
Country Templates
ATS Analyzer
CV Comparison
Version History
Export

Workflow:

SELECT JOB
 ↓
SELECT COUNTRY
 ↓
GENERATE
 ↓
ANALYZE
 ↓
REVIEW
 ↓
EDIT
 ↓
EXPORT
66. APPLICATION CENTER

Show:

Total Applications
Response Rate
Screening Rate
Interview Rate
Offer Rate

Views:

Kanban
Table
Timeline

Each application should display:

Company
Role
Country
Match
Authenticity
Sponsorship
CV Version
Applied Date
Current Stage
Next Action
67. ANALYTICS

Create charts for:

Applications by Country
Applications by Role
Response Rate
Interview Rate
Offer Rate
Match Score vs Response
CV Version Performance
Sponsorship vs Interview Rate
Source Performance
Company Response Rate

Filters:

date
country
role
source
application status
68. COUNTRY ANALYTICS

Show:

Country
Applications
Responses
Interviews
Offers
Response Rate
Interview Rate

Example:

UK
42 applications
8 responses
4 interviews

UAE
31 applications
11 responses
6 interviews

All numbers must come from actual database data.

69. SOURCE PERFORMANCE

Track:

Jobs discovered
Verified jobs
High-match jobs
Applications
Responses
Interviews
Offers

Calculate source response rates.

70. ADMIN SOURCE HEALTH

Admin view:

Source
Status
Last Sync
Next Sync
Jobs Found
Jobs Updated
Errors
Average Processing Time

Never hide source failures.

71. MOBILE DESIGN

On mobile:

Bottom navigation:

Home
Jobs
Applications
CV
AI

Sidebar becomes drawer.

Tables become cards.

AI command bar becomes floating action button.

Cards stack vertically.

All actions must remain accessible.

72. RESPONSIVE BREAKPOINTS

Support:

Mobile
Tablet
Laptop
Desktop
Large Desktop

Do not design desktop-only.

73. DESIGN LANGUAGE

Visual direction:

premium
professional
modern
intelligent
clean
minimal
high-end
data-rich
elegant
responsive

Use:

subtle glass effects
soft shadows
refined borders
sophisticated typography
smooth transitions
restrained gradients
meaningful micro-interactions

Avoid:

excessive neon
excessive 3D
clutter
childish visuals
unnecessary animations
74. DARK/LIGHT MODE

Support:

Light
Dark
System

Both themes must be deliberately designed.

Do not simply invert colors.

75. ACCESSIBILITY

Implement:

semantic HTML
keyboard navigation
ARIA labels
focus states
sufficient contrast
screen reader compatibility
reduced motion
accessible forms
76. EMPTY STATES

Every major page needs a useful empty state.

Example:

No CV uploaded.

Upload your Master CV to activate AI matching.

[Upload CV]

Another:

No applications yet.

Find your first matching opportunity.

[Find Jobs]
77. ERROR STATES

Never use only:

Something went wrong.

Provide actionable errors.

Example:

Job analysis failed because the source could not be accessed.

[Retry]
[Open Source]
[Enter Job Manually]
78. SECURITY

Implement:

secure authentication
authorization
password hashing
secure cookies
input validation
rate limiting
CSRF protection where appropriate
XSS prevention
SQL injection prevention
file validation
MIME validation
file size limits
secure secrets
audit logging

Never expose:

database passwords
API keys
OAuth secrets
AI credentials

in client-side code.

79. PRIVACY

Candidate data is sensitive.

Support:

Export Data
Delete CV
Delete Application History
Delete Account
Manage Permissions

AI processing should be local by default.

External providers should require explicit configuration.

80. FILE STORAGE

Support secure storage for:

CVs
tailored CVs
cover letters
application documents

Validate:

extension
MIME type
file size
content

Prevent path traversal.

81. LOGGING

Use structured logs.

Track:

jobProcessingTime
aiProcessingTime
queueFailures
sourceFailures
databaseErrors
automationErrors
realtimeConnectionErrors
82. OBSERVABILITY

Create system health metrics:

API Health
Database Health
Redis Health
Queue Health
AI Health
Source Health
Realtime Health
Storage Health
83. TESTING

Test:

CV Parsing
Job Parsing
Requirement Extraction
Candidate Matching
Authenticity
Sponsorship
Deduplication
CV Generation
Application State
Queue Processing
Realtime Events
API Validation
Authentication
Authorization
File Upload Security
84. TEST FIXTURES

Create fixtures for:

valid job
duplicate job
expired job
suspicious job
sponsored job
non-sponsored job
remote job
hybrid job
missing salary
missing employer
invalid URL
invalid CV
malformed AI output
85. PROJECT STRUCTURE

Recommended structure:

careerpilot-ai/

apps/
    web/
    api/

packages/
    ui/
    types/
    scoring/
    ai/
    prompts/
    country-rules/

services/
    job-discovery/
    job-parser/
    verification/
    sponsorship/
    matching/
    cv-parser/
    document-generator/
    browser-agent/
    email-intelligence/

workers/
    discovery/
    processing/
    notifications/

database/
    migrations/
    seeds/

templates/
    uk/
    uae/
    usa/
    australia/
    new-zealand/
    ireland/
    sweden/
    switzerland/

tests/

docker/

docs/

PROJECT_SPEC.md
CLAUDE.md
README.md
ARCHITECTURE.md
IMPLEMENTATION_PLAN.md

The exact structure may be adjusted after repository inspection.

86. ENVIRONMENT

Create:

.env.example

Possible variables:

DATABASE_URL=
REDIS_URL=
OLLAMA_BASE_URL=
NEXT_PUBLIC_APP_URL=
SESSION_SECRET=
STORAGE_PATH=

Never commit real secrets.

87. DOCKER

Provide:

docker-compose.yml

Services should support:

PostgreSQL
Redis
Ollama
Web
API
Workers

Use health checks where possible.

88. ZERO-COST DEVELOPMENT

The MVP must be capable of running without paid services.

Prefer:

Ollama
PostgreSQL
pgvector
Redis
BullMQ
Playwright
Docker
Python
Tesseract
GitHub
Local File Storage

Paid services may be added later through adapters.

89. NO FAKE DATA

Never pretend demo data is live.

If seed data is used:

DEMO DATA

must be clearly identifiable.

If a connector is not configured:

CONNECTOR NOT CONFIGURED

must be shown.

Never fake:

job counts
live timestamps
job listings
sponsorship
authenticity
AI scores
application submissions
interview events
recruiter responses
90. JOB SOURCE COMPLIANCE

The platform must respect applicable:

website terms
API terms
robots directives where applicable
rate limits
authentication requirements
access controls

Do not implement methods intended to evade protections.

If a source does not permit automated access, support:

official API integration
permitted feed
user-provided URL
manual import
91. REAL-TIME UI REQUIREMENT

The phrase:

LIVE

must only be used when backed by actual system events.

Example:

● LIVE

Last event:
3 seconds ago

The frontend should receive events without full-page refresh.

92. JOB REFRESH STRATEGY

Do not use one universal interval.

Each source should have:

recommendedRefreshInterval
minimumRefreshInterval
maximumRefreshInterval

Use adaptive polling where possible.

Increase refresh frequency for:

high-value sources
recently changed feeds
sources with reliable updates

Decrease frequency for:

unstable sources
low-value sources
inactive sources
93. CACHING

Use caching for:

company metadata
country rules
repeated job URLs
AI results where safe
source metadata

Use invalidation when source content changes.

94. IDEMPOTENCY

Every job ingestion and processing step should be idempotent.

If the same event arrives twice:

It must not create duplicate records or duplicate applications.

95. RATE LIMITING

Apply rate limits to:

public APIs
AI requests
source connectors
application automation
authentication
user-triggered expensive operations
96. AI COST CONTROL

Because the initial product should be free:

Use AI intelligently.

Do not send the entire CV and entire job description to an LLM repeatedly.

Use:

extraction once
structured candidate profile
embeddings
caching
deterministic scoring
targeted prompts
background processing
97. AI ARCHITECTURE PRINCIPLE

Use AI for:

Extraction
Classification
Semantic understanding
Summarization
CV tailoring
Cover letters
Natural-language search
Interview preparation

Use deterministic code for:

Scoring
Validation
Permissions
State transitions
Security
Database operations
Rate limiting
Application submission control

AI should not control critical business logic without validation.

98. USER APPROVAL SYSTEM

Create configurable approval modes:

ALWAYS_REQUIRE_APPROVAL
APPROVE_DOCUMENTS_ONLY
APPROVE_BEFORE_SUBMISSION
MANUAL_ONLY

Default:

ALWAYS_REQUIRE_APPROVAL
99. AUDIT LOG

Record important actions:

CV uploaded
CV generated
CV edited
Job analyzed
Job verified
Match calculated
Application prepared
Application approved
Application submitted
Application status changed
Email imported
Interview created
Automation failed

Each record:

userId
action
entity
entityId
timestamp
metadata
100. NOTIFICATION CENTER

Notifications should support:

New Match
New Sponsored Job
Job Updated
Job Expiring
Application Prepared
Application Submitted
Recruiter Response
Interview Scheduled
Offer Received
Automation Requires Review
Source Failure
101. NOTIFICATION PRIORITY

Priorities:

CRITICAL
HIGH
MEDIUM
LOW
INFO
102. CAREER SCORE

Create a career score based on actual profile data.

Possible dimensions:

Profile Completeness
CV Quality
Skill Relevance
Portfolio Quality
Application Performance
Response Rate
Interview Rate

Do not create arbitrary scores without explanation.

103. APPLICATION PERFORMANCE

Calculate:

Application Count
Response Count
Response Rate
Screening Count
Interview Count
Interview Rate
Offer Count
Offer Rate

Allow date filtering.

104. COUNTRY PERFORMANCE

Calculate:

applications
responses
interviews
offers
responseRate
interviewRate
offerRate

This helps the user understand where their profile performs best.

105. CV PERFORMANCE

Track which CV version was used.

Calculate:

CV Version
Applications
Responses
Interviews
Offers
Response Rate

This allows data-driven CV optimization.

106. JOB SOURCE PERFORMANCE

Track:

source
jobs
verifiedJobs
matchedJobs
applications
responses
interviews
offers
107. COMPANY PERFORMANCE

Track:

company
applications
responses
interviews
offers
responseRate
108. RECRUITER MANAGEMENT

Allow users to save:

Recruiter
Company
Email
LinkedIn URL
Role
Country
Notes
Last Contact
Status

Statuses:

NEW
CONTACTED
RESPONDED
INTERVIEW
CLOSED
109. RECRUITMENT AGENCY DATABASE

Create architecture for:

agency
country
website
specialization
industries
roles
location
verified
source
lastChecked

The platform should eventually maintain a country-wise recruitment agency directory.

Do not claim agencies are legitimate without evidence.

110. JOB PLATFORM DIRECTORY

Create a configurable directory of job sources.

Categories:

GENERAL
TECH
REMOTE
COUNTRY_SPECIFIC
RECRUITMENT
GOVERNMENT
COMPANY_CAREER

Each entry:

name
website
country
category
integrationType
status
111. MANUAL JOB IMPORT

Allow users to paste:

Job URL

or:

Job Description

The platform should analyze it exactly like an ingested job.

This ensures the core product remains useful even without external source integrations.

112. MANUAL APPLICATION

Users can manually create an application.

Fields:

company
role
jobUrl
country
salary
remote
sponsorship
status
notes
113. SAVED JOBS

Users can:

save
unsave
categorize
add notes
prioritize

Categories:

TOP PRIORITY
APPLY LATER
RESEARCH
FOLLOW UP
114. JOB COMPARISON

Allow comparing up to several jobs.

Compare:

Match
Authenticity
Sponsorship
Remote
Salary
Experience
Skills
Location
Freshness
115. AI APPLICATION STRATEGY

For each job:

Generate:

Recommended CV
Recommended Cover Letter
Key Strengths
Potential Gaps
Application Priority
Suggested Application Strategy
116. AI JOB SEARCH NATURAL LANGUAGE

Input:

I want remote senior React jobs in the UK that sponsor international candidates and pay at least £60,000.

Convert into:

{
  "country": ["UK"],
  "role": ["Senior React Developer"],
  "remote": true,
  "sponsorship": true,
  "salaryMin": 60000,
  "currency": "GBP"
}

Then search actual indexed job data.

117. SEMANTIC SEARCH

Users should be able to search by concepts rather than exact keywords.

Example:

Frontend roles involving React and modern JavaScript frameworks.

The engine should retrieve:

React
Next.js
frontend engineering
TypeScript
modern JS frameworks
118. MATCHING EXPLANATION

Every match must have:

Why you match
What you lack
What is uncertain
What evidence supports the score
119. APPLICATION READINESS

Create:

Application Readiness Score

based on:

CV ready
cover letter ready
candidate profile complete
required documents
application answers
job eligibility
sponsorship clarity
120. JOB APPLICATION CHECKLIST

Before submission:

✓ Job verified
✓ Candidate match reviewed
✓ Sponsorship reviewed
✓ CV generated
✓ CV reviewed
✓ Cover letter reviewed
✓ Required questions answered
✓ Required documents uploaded
✓ User approval obtained
121. USER CONTROL

The user must always be able to:

edit AI output
reject AI changes
cancel automation
stop an agent
disable job alerts
disable integrations
delete documents
delete applications
122. PERFORMANCE TARGETS

Target:

Fast dashboard load
Fast job search
Responsive UI
Efficient database queries
Background AI processing
No unnecessary full-page refresh

Large lists must use:

pagination
virtualization
server-side filtering
123. ERROR RECOVERY

Every worker should support:

retry
backoff
timeout
dead-letter queue
manual retry
error logging
124. DEPLOYMENT ARCHITECTURE

The project should be deployable later to:

Frontend
Backend
PostgreSQL
Redis
Workers
Ollama / external AI
Storage

Keep deployment configuration modular.

125. README REQUIREMENTS

README must contain:

Project Overview
Features
Architecture
Prerequisites
Installation
Environment Variables
Database Setup
Redis Setup
Ollama Setup
Model Setup
Development
Testing
Build
Deployment
Troubleshooting
126. DEVELOPMENT COMMANDS

Provide convenient commands such as:

npm install
npm run dev
npm run build
npm run lint
npm run typecheck
npm run test
npm run db:migrate
npm run db:seed

Exact commands may depend on final architecture.

127. DEVELOPMENT PHASES

Implementation order:

Phase 0

Repository inspection and architecture.

Phase 1

Foundation.

Phase 2

Database.

Phase 3

Candidate/CV intelligence.

Phase 4

Job analysis.

Phase 5

Authenticity.

Phase 6

Sponsorship.

Phase 7

Matching.

Phase 8

CV Studio.

Phase 9

Application tracking.

Phase 10

Real-time infrastructure.

Phase 11

Job discovery.

Phase 12

Application automation.

Phase 13

Email intelligence.

Phase 14

AI Agent Center.

Phase 15

Analytics.

Phase 16

Security and privacy hardening.

Phase 17

Testing.

Phase 18

Deployment.

128. MVP DEFINITION

The first working MVP must support:

User
 ↓
Upload CV
 ↓
Candidate Profile
 ↓
Paste Job URL
 ↓
Extract Job
 ↓
Authenticity Analysis
 ↓
Sponsorship Analysis
 ↓
Candidate Match
 ↓
Generate Tailored CV
 ↓
Generate Cover Letter
 ↓
Create Application
 ↓
Track Application

This must work end-to-end before large-scale discovery is implemented.

129. SECOND MVP

After the first vertical slice works:

Permitted Job Sources
 ↓
Background Workers
 ↓
Job Normalization
 ↓
Deduplication
 ↓
Verification
 ↓
Matching
 ↓
Real-Time Updates
 ↓
Notifications
130. ADVANCED FEATURES

After core functionality is stable:

Playwright application preparation
email integration
interview tracking
AI interview preparation
agency intelligence
source performance
country analytics
CV performance
advanced AI command bar
career score
advanced automation
131. PRODUCT QUALITY

The finished application should feel like a real commercial AI SaaS product.

It must be:

intelligent
fast
reliable
explainable
secure
scalable
responsive
accessible
maintainable
modular
automation-ready
132. FINAL USER EXPERIENCE

The ideal experience:

The user opens CareerPilot AI.

They upload their Master CV.

CareerPilot AI understands their professional profile.

The user selects:

Remote
Sponsorship Required

Countries:

UK
UAE
USA
Australia
New Zealand
Ireland
Sweden
Switzerland

The system continuously processes permitted job sources.

A qualifying job is detected.

The system:

normalizes it
 ↓
deduplicates it
 ↓
verifies employer information
 ↓
analyzes sponsorship
 ↓
analyzes remote eligibility
 ↓
calculates candidate match
 ↓
ranks it

The user receives:

🔥 NEW HIGH-MATCH JOB

Match: 94%
Authenticity: 96%
Sponsorship: 82%
Remote: Yes

[View Job]

The user clicks:

Prepare Application

CareerPilot AI:

analyzes requirements
 ↓
selects relevant candidate evidence
 ↓
creates tailored CV
 ↓
checks ATS compatibility
 ↓
creates cover letter
 ↓
prepares application
 ↓
asks for user approval

After approval:

Application submitted

The platform tracks:

Application
 ↓
Screening
 ↓
Assessment
 ↓
Interview
 ↓
Offer

The candidate has one central system instead of manually managing dozens of job platforms.

133. NON-NEGOTIABLE PRINCIPLES
Principle 1 — No fabricated information

Never invent candidate facts, job facts, company facts, sponsorship, salaries, or application outcomes.

Principle 2 — No fake real-time

"Live" means actual events.

Principle 3 — Explainable AI

Every important AI score must show evidence.

Principle 4 — Deterministic critical logic

Use code for:

scoring
security
permissions
state transitions
validation
Principle 5 — AI assists, not blindly controls

AI output must be validated.

Principle 6 — User control

Application submission should require user approval by default.

Principle 7 — Respect access restrictions

Do not bypass:

CAPTCHA
authentication
anti-bot controls
rate limits
access restrictions
Principle 8 — Local-first

The MVP should work with free/open-source/local technologies.

Principle 9 — Modular integrations

No job source should be deeply coupled to the core system.

Principle 10 — Build vertically

Always prioritize a complete working flow over dozens of incomplete pages.

134. DEFINITION OF DONE

A feature is considered complete only when:

frontend exists
backend exists where required
database integration exists
validation exists
error handling exists
loading states exist
empty states exist
responsive UI exists
tests exist where applicable
no fake functionality is used
type checking passes
linting passes
build succeeds
documentation is updated
135. FINAL IMPLEMENTATION DIRECTIVE

CareerPilot AI must be implemented as a genuine full-stack AI product.

Do not build only a dashboard.

Do not build only a UI prototype.

Do not build fake job feeds.

Do not fake AI intelligence.

Do not fabricate sponsorship.

Do not claim that jobs are guaranteed genuine.

Do not claim that sponsorship is guaranteed.

Do not bypass third-party protections.

Build the system around real data, validated AI outputs, explainable scoring, modular connectors, background processing, event-driven updates, secure document handling, and user-controlled automation.

The first objective is:

CV
 ↓
Candidate Profile
 ↓
Job
 ↓
Verification
 ↓
Sponsorship
 ↓
Matching
 ↓
Tailored CV
 ↓
Application
 ↓
Tracking

Once this flow is stable, expand into real-time job discovery and automation.

The final product should function as an AI-powered international career command center rather than a conventional job board.