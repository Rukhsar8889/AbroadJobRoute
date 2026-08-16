-- CreateEnum
CREATE TYPE "CvTemplateSource" AS ENUM ('SYSTEM', 'USER_UPLOAD');

-- CreateEnum
CREATE TYPE "BulkApplyRunStatus" AS ENUM ('QUEUED', 'RUNNING', 'COMPLETED', 'COMPLETED_WITH_ERRORS', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "BulkApplyItemStatus" AS ENUM ('QUEUED', 'PREPARING', 'SUBMITTED', 'MANUAL_ACTION_REQUIRED', 'SKIPPED_HIGH_RISK', 'SKIPPED_DAILY_LIMIT', 'SKIPPED_DUPLICATE', 'FAILED');

-- AlterTable
ALTER TABLE "CandidateProfile" ADD COLUMN     "certifications" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "nationality" TEXT,
ADD COLUMN     "noticePeriod" TEXT,
ADD COLUMN     "projects" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "references" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "visaStatus" TEXT;

-- CreateTable
CREATE TABLE "CvTemplateAsset" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "countryCode" TEXT,
    "format" "DocumentFormat" NOT NULL,
    "source" "CvTemplateSource" NOT NULL DEFAULT 'USER_UPLOAD',
    "fileKey" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "checksum" TEXT NOT NULL,
    "notes" TEXT,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CvTemplateAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BulkApplyRun" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "BulkApplyRunStatus" NOT NULL DEFAULT 'QUEUED',
    "minimumMatchScore" INTEGER NOT NULL DEFAULT 75,
    "requestedCount" INTEGER NOT NULL DEFAULT 0,
    "processedCount" INTEGER NOT NULL DEFAULT 0,
    "submittedCount" INTEGER NOT NULL DEFAULT 0,
    "skippedCount" INTEGER NOT NULL DEFAULT 0,
    "failedCount" INTEGER NOT NULL DEFAULT 0,
    "dailyLimit" INTEGER NOT NULL DEFAULT 5,
    "error" TEXT,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BulkApplyRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BulkApplyItem" (
    "id" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "applicationId" TEXT,
    "status" "BulkApplyItemStatus" NOT NULL DEFAULT 'QUEUED',
    "matchScore" INTEGER,
    "countryCode" TEXT,
    "cvVersionId" TEXT,
    "detail" TEXT,
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BulkApplyItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CvTemplateAsset_userId_deletedAt_idx" ON "CvTemplateAsset"("userId", "deletedAt");

-- CreateIndex
CREATE INDEX "BulkApplyRun_userId_createdAt_idx" ON "BulkApplyRun"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "BulkApplyItem_runId_status_idx" ON "BulkApplyItem"("runId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "BulkApplyItem_runId_jobId_key" ON "BulkApplyItem"("runId", "jobId");

-- AddForeignKey
ALTER TABLE "CvTemplateAsset" ADD CONSTRAINT "CvTemplateAsset_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BulkApplyRun" ADD CONSTRAINT "BulkApplyRun_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BulkApplyItem" ADD CONSTRAINT "BulkApplyItem_runId_fkey" FOREIGN KEY ("runId") REFERENCES "BulkApplyRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BulkApplyItem" ADD CONSTRAINT "BulkApplyItem_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;
