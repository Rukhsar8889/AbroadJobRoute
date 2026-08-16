-- Development-only seed data. These are clearly labelled demo positions used to
-- exercise the application form locally; never load this file in production.
INSERT INTO "Job" (
  "id", "title", "normalizedTitle", "companyName", "countryCode", "city", "location",
  "remoteType", "employmentType", "seniority", "description", "status", "contentHash",
  "postedAt", "createdAt", "updatedAt"
) VALUES
  (
    'dev-job-backend-engineer', 'DEV SEED — Backend Engineer', 'dev seed backend engineer',
    'Demo Employer Ltd', 'GB', 'London', 'London, United Kingdom', 'HYBRID', 'Full-time', 'Mid',
    'Development seed record used to test the candidate application flow locally.', 'ACTIVE',
    'dev-seed-backend-engineer', NOW(), NOW(), NOW()
  ),
  (
    'dev-job-data-analyst', 'DEV SEED — Data Analyst', 'dev seed data analyst',
    'Demo Employer Ltd', 'AE', 'Dubai', 'Dubai, United Arab Emirates', 'ONSITE', 'Full-time', 'Entry',
    'Development seed record used to test the candidate application flow locally.', 'ACTIVE',
    'dev-seed-data-analyst', NOW(), NOW(), NOW()
  )
ON CONFLICT ("id") DO NOTHING;
