-- AlterTable
ALTER TABLE "CandidatePreference" ADD COLUMN     "maximumSalary" INTEGER,
ADD COLUMN     "workModels" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "CandidateProfile" ADD COLUMN     "agentSettings" JSONB,
ADD COLUMN     "workspaceConfiguredAt" TIMESTAMP(3);
