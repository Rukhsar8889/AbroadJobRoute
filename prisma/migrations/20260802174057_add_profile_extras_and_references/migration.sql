-- CreateTable
CREATE TABLE "SourceSync" (
    "id" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "status" "SourceHealth" NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "discovered" INTEGER NOT NULL DEFAULT 0,
    "created" INTEGER NOT NULL DEFAULT 0,
    "updated" INTEGER NOT NULL DEFAULT 0,
    "rejected" INTEGER NOT NULL DEFAULT 0,
    "error" TEXT,

    CONSTRAINT "SourceSync_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SourceSync_sourceId_startedAt_idx" ON "SourceSync"("sourceId", "startedAt");

-- AddForeignKey
ALTER TABLE "SourceSync" ADD CONSTRAINT "SourceSync_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "JobSource"("id") ON DELETE CASCADE ON UPDATE CASCADE;
